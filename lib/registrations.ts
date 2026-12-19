import { neon } from "@neondatabase/serverless";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { tournament } from "./config";
import {
  CODE_MAX_ATTEMPTS,
  CODE_MAX_SENDS,
  CODE_RESEND_MS,
  CODE_TTL_MS,
  emailCodeMatches,
  generateEmailCode,
  hashEmailCode,
  normalizeEmailCode,
} from "./emailCode";
import { computeAmount } from "./pricing";
import type { Registration, RegistrationInput, RegistrationStatus } from "./types";

const PENDING_TTL_MS = 60 * 60 * 1000;

export type RegistrationPatch = Partial<
  Pick<
    Registration,
    | "status"
    | "stripeSessionId"
    | "paidAt"
    | "codeHash"
    | "codeExpiresAt"
    | "codeAttempts"
    | "codeSentCount"
    | "codeSentAt"
  >
>;

type Store = {
  countTaken(): Promise<number>;
  list(): Promise<Registration[]>;
  insertIfRoom(registration: Registration): Promise<boolean>;
  insertUnverified(registration: Registration): Promise<void>;
  update(id: string, patch: RegistrationPatch): Promise<Registration | null>;
  confirmIfRoom(id: string): Promise<Registration | "full" | "missing">;
  find(key: "id" | "stripeSessionId", value: string): Promise<Registration | null>;
};

export type Sql = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => Promise<Record<string, unknown>[]>;

const DATA_PATH = path.join(process.cwd(), "data", "registrations.json");

let writeQueue: Promise<void> = Promise.resolve();

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(fn, fn);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function samePerson(a: Registration, b: Pick<Registration, "email" | "firstName" | "lastName">) {
  return (
    a.email.toLowerCase() === b.email.toLowerCase() &&
    a.firstName.toLowerCase() === b.firstName.toLowerCase() &&
    a.lastName.toLowerCase() === b.lastName.toLowerCase()
  );
}

async function readRows(): Promise<Registration[]> {
  try {
    const parsed = JSON.parse(await readFile(DATA_PATH, "utf8")) as { registrations?: unknown };
    if (!Array.isArray(parsed.registrations)) return [];
    return (parsed.registrations as Registration[]).map((r) => ({
      ...r,
      level: r.level ?? "",
      training: Boolean(r.training),
      photoConsent: Boolean(r.photoConsent),
    }));
  } catch {
    return [];
  }
}

async function writeRows(registrations: Registration[]) {
  await mkdir(path.dirname(DATA_PATH), { recursive: true });
  await writeFile(DATA_PATH, JSON.stringify({ registrations }, null, 2), "utf8");
}

function occupiesSpot(reg: Registration, now = Date.now()) {
  if (reg.status === "paid" || reg.status === "demo" || reg.status === "confirmed") return true;
  if (reg.status === "pending") {
    return now - new Date(reg.createdAt).getTime() < PENDING_TTL_MS;
  }
  return false;
}

const fileStore: Store = {
  async countTaken() {
    return (await readRows()).filter((r) => occupiesSpot(r)).length;
  },
  async list() {
    return (await readRows()).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  insertIfRoom(registration) {
    return withLock(async () => {
      const rows = await readRows();
      if (rows.filter((r) => occupiesSpot(r)).length >= tournament.capacity) return false;
      rows.push(registration);
      await writeRows(rows);
      return true;
    });
  },
  insertUnverified(registration) {
    return withLock(async () => {
      const rows = (await readRows()).filter(
        (r) => !(r.status === "unverified" && samePerson(r, registration)),
      );
      rows.push(registration);
      await writeRows(rows);
    });
  },
  update(id, patch) {
    return withLock(async () => {
      const rows = await readRows();
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) return null;
      rows[index] = { ...rows[index], ...patch };
      await writeRows(rows);
      return rows[index];
    });
  },
  confirmIfRoom(id) {
    return withLock(async () => {
      const rows = await readRows();
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) return "missing";
      const current = rows[index];
      if (current.status === "confirmed" || current.status === "paid" || current.status === "demo") {
        return current;
      }
      if (current.status !== "unverified") return "missing";
      if (rows.filter((r) => occupiesSpot(r)).length >= tournament.capacity) return "full";
      rows[index] = {
        ...current,
        status: "confirmed",
        codeHash: undefined,
        codeExpiresAt: undefined,
        codeAttempts: 0,
      };
      await writeRows(rows);
      return rows[index];
    });
  },
  async find(key, value) {
    return (await readRows()).find((r) => r[key] === value) ?? null;
  },
};

function toIso(value: unknown) {
  return new Date(value as string).toISOString();
}

function fromRow(r: Record<string, unknown>): Registration {
  return {
    id: String(r.id),
    createdAt: toIso(r.created_at),
    status: r.status as RegistrationStatus,
    firstName: String(r.first_name),
    lastName: String(r.last_name),
    email: String(r.email),
    phone: String(r.phone),
    level: String(r.level ?? "") as Registration["level"],
    doubles: Boolean(r.doubles),
    doublesPartner: String(r.doubles_partner ?? ""),
    training: Boolean(r.training),
    aperitif: Boolean(r.aperitif),
    photoConsent: Boolean(r.photo_consent),
    club: String(r.club ?? ""),
    amountChf: Number(r.amount_chf),
    stripeSessionId: r.stripe_session_id ? String(r.stripe_session_id) : undefined,
    paidAt: r.paid_at ? toIso(r.paid_at) : undefined,
    codeHash: r.code_hash ? String(r.code_hash) : undefined,
    codeExpiresAt: r.code_expires_at ? toIso(r.code_expires_at) : undefined,
    codeAttempts: Number(r.code_attempts ?? 0),
    codeSentCount: Number(r.code_sent_count ?? 0),
    codeSentAt: r.code_sent_at ? toIso(r.code_sent_at) : undefined,
  };
}

export function postgresStore(sql: Sql): Store {
  let ready: Promise<unknown> | null = null;
  const migrate = async () => {
    await sql`
      create table if not exists registrations (
        id text primary key,
        created_at timestamptz not null default now(),
        status text not null,
        first_name text not null,
        last_name text not null,
        email text not null,
        phone text not null,
        age_group text,
        singles boolean not null default false,
        level text not null default '',
        doubles boolean not null,
        doubles_partner text not null default '',
        training boolean not null default false,
        aperitif boolean not null,
        photo_consent boolean not null default false,
        club text not null default '',
        amount_chf integer not null,
        stripe_session_id text,
        paid_at timestamptz,
        code_hash text,
        code_expires_at timestamptz,
        code_attempts integer not null default 0,
        code_sent_count integer not null default 0,
        code_sent_at timestamptz
      )
    `;
    await sql`alter table registrations add column if not exists level text not null default ''`;
    await sql`alter table registrations add column if not exists photo_consent boolean not null default false`;
    await sql`alter table registrations add column if not exists training boolean not null default false`;
    await sql`alter table registrations add column if not exists code_hash text`;
    await sql`alter table registrations add column if not exists code_expires_at timestamptz`;
    await sql`alter table registrations add column if not exists code_attempts integer not null default 0`;
    await sql`alter table registrations add column if not exists code_sent_count integer not null default 0`;
    await sql`alter table registrations add column if not exists code_sent_at timestamptz`;
    await sql`alter table registrations alter column age_group drop not null`;
    await sql`alter table registrations alter column singles set default false`;
  };
  const init = () =>
    (ready ??= migrate().catch((err) => {
      ready = null;
      throw err;
    }));

  return {
    async countTaken() {
      await init();
      const [row] = await sql`
        select count(*)::int as taken from registrations
        where status in ('paid', 'demo', 'confirmed')
          or (status = 'pending' and created_at > now() - interval '1 hour')
      `;
      return Number(row.taken);
    },
    async list() {
      await init();
      return (await sql`select * from registrations order by created_at desc`).map(fromRow);
    },
    async insertIfRoom(r) {
      await init();
      const rows = await sql`
        insert into registrations (
          id, created_at, status, first_name, last_name, email, phone, level,
          doubles, doubles_partner, training, aperitif, photo_consent, club, amount_chf
        )
        select
          ${r.id}, ${r.createdAt}::timestamptz, ${r.status}, ${r.firstName}, ${r.lastName},
          ${r.email}, ${r.phone}, ${r.level}, ${r.doubles}, ${r.doublesPartner},
          ${r.training}, ${r.aperitif}, ${r.photoConsent}, ${r.club}, ${r.amountChf}
        where (
          select count(*) from registrations
          where status in ('paid', 'demo', 'confirmed')
            or (status = 'pending' and created_at > now() - interval '1 hour')
        ) < ${tournament.capacity}
        returning id
      `;
      return rows.length > 0;
    },
    async insertUnverified(r) {
      await init();
      await sql`
        delete from registrations
        where status = 'unverified'
          and lower(email) = ${r.email.toLowerCase()}
          and lower(first_name) = ${r.firstName.toLowerCase()}
          and lower(last_name) = ${r.lastName.toLowerCase()}
      `;
      await sql`
        insert into registrations (
          id, created_at, status, first_name, last_name, email, phone, level,
          doubles, doubles_partner, training, aperitif, photo_consent, club, amount_chf,
          code_hash, code_expires_at, code_attempts, code_sent_count, code_sent_at
        )
        values (
          ${r.id}, ${r.createdAt}::timestamptz, ${r.status}, ${r.firstName}, ${r.lastName},
          ${r.email}, ${r.phone}, ${r.level}, ${r.doubles}, ${r.doublesPartner},
          ${r.training}, ${r.aperitif}, ${r.photoConsent}, ${r.club}, ${r.amountChf},
          ${r.codeHash ?? null}, ${r.codeExpiresAt ?? null}::timestamptz,
          ${r.codeAttempts ?? 0}, ${r.codeSentCount ?? 0}, ${r.codeSentAt ?? null}::timestamptz
        )
      `;
    },
    async update(id, patch) {
      await init();
      const [row] = await sql`
        update registrations set
          status = coalesce(${patch.status ?? null}, status),
          stripe_session_id = coalesce(${patch.stripeSessionId ?? null}, stripe_session_id),
          paid_at = coalesce(${patch.paidAt ?? null}::timestamptz, paid_at),
          code_hash = coalesce(${patch.codeHash ?? null}, code_hash),
          code_expires_at = coalesce(${patch.codeExpiresAt ?? null}::timestamptz, code_expires_at),
          code_attempts = coalesce(${patch.codeAttempts ?? null}, code_attempts),
          code_sent_count = coalesce(${patch.codeSentCount ?? null}, code_sent_count),
          code_sent_at = coalesce(${patch.codeSentAt ?? null}::timestamptz, code_sent_at)
        where id = ${id}
        returning *
      `;
      return row ? fromRow(row) : null;
    },
    async confirmIfRoom(id) {
      await init();
      const existing = await this.find("id", id);
      if (!existing) return "missing";
      if (existing.status === "confirmed" || existing.status === "paid" || existing.status === "demo") {
        return existing;
      }
      if (existing.status !== "unverified") return "missing";
      const rows = await sql`
        update registrations set
          status = 'confirmed',
          code_hash = null,
          code_expires_at = null,
          code_attempts = 0
        where id = ${id}
          and status = 'unverified'
          and (
            select count(*) from registrations
            where status in ('paid', 'demo', 'confirmed')
              or (status = 'pending' and created_at > now() - interval '1 hour')
          ) < ${tournament.capacity}
        returning *
      `;
      if (rows[0]) return fromRow(rows[0]);
      return "full";
    },
    async find(key, value) {
      await init();
      const [row] =
        key === "id"
          ? await sql`select * from registrations where id = ${value}`
          : await sql`select * from registrations where stripe_session_id = ${value}`;
      return row ? fromRow(row) : null;
    },
  };
}

const databaseUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL;
const store: Store = databaseUrl ? postgresStore(neon(databaseUrl)) : fileStore;

export async function getStats() {
  const taken = await store.countTaken();
  return {
    capacity: tournament.capacity,
    taken,
    remaining: Math.max(0, tournament.capacity - taken),
  };
}

export function listRegistrations() {
  return store.list();
}

function withCode(registration: Registration, code: string, sentCount: number) {
  const now = new Date();
  return {
    ...registration,
    codeHash: hashEmailCode(registration.id, code),
    codeExpiresAt: new Date(now.getTime() + CODE_TTL_MS).toISOString(),
    codeAttempts: 0,
    codeSentCount: sentCount,
    codeSentAt: now.toISOString(),
  } satisfies Registration;
}

export async function createUnverifiedRegistration(input: RegistrationInput) {
  const id = crypto.randomUUID();
  const code = generateEmailCode();
  const registration = withCode(
    {
      id,
      createdAt: new Date().toISOString(),
      status: "unverified",
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      level: input.level,
      doubles: input.doubles,
      doublesPartner: input.doublesPartner ?? "",
      training: input.training,
      aperitif: input.aperitif,
      photoConsent: input.photoConsent,
      club: input.club ?? "",
      amountChf: computeAmount(input),
    },
    code,
    1,
  );
  await store.insertUnverified(registration);
  return { registration, code };
}

export async function createRegistration(
  input: RegistrationInput,
  status: RegistrationStatus = "confirmed",
) {
  const registration: Registration = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status,
    firstName: input.firstName,
    lastName: input.lastName,
    email: input.email,
    phone: input.phone,
    level: input.level,
    doubles: input.doubles,
    doublesPartner: input.doublesPartner ?? "",
    training: input.training,
    aperitif: input.aperitif,
    photoConsent: input.photoConsent,
    club: input.club ?? "",
    amountChf: computeAmount(input),
  };
  if (!(await store.insertIfRoom(registration))) {
    throw new Error("COMPLET");
  }
  return registration;
}

export async function verifyEmailCode(id: string, rawCode: string) {
  const code = normalizeEmailCode(rawCode);
  const registration = await store.find("id", id);
  if (!registration) return { ok: false as const, error: "missing" as const };
  if (registration.status === "confirmed" || registration.status === "paid" || registration.status === "demo") {
    return { ok: true as const, registration, justConfirmed: false };
  }
  if (registration.status !== "unverified" || !registration.codeHash) {
    return { ok: false as const, error: "missing" as const };
  }
  if ((registration.codeAttempts ?? 0) >= CODE_MAX_ATTEMPTS) {
    return { ok: false as const, error: "locked" as const };
  }
  if (!registration.codeExpiresAt || Date.now() > new Date(registration.codeExpiresAt).getTime()) {
    return { ok: false as const, error: "expired" as const };
  }
  if (code.length !== 6 || !emailCodeMatches(id, code, registration.codeHash)) {
    const attempts = (registration.codeAttempts ?? 0) + 1;
    await store.update(id, { codeAttempts: attempts });
    return { ok: false as const, error: attempts >= CODE_MAX_ATTEMPTS ? "locked" : "wrong" };
  }
  const confirmed = await store.confirmIfRoom(id);
  if (confirmed === "full") return { ok: false as const, error: "full" as const };
  if (confirmed === "missing") return { ok: false as const, error: "missing" as const };
  return { ok: true as const, registration: confirmed, justConfirmed: true };
}

export async function resendEmailCode(id: string) {
  const registration = await store.find("id", id);
  if (!registration || registration.status !== "unverified") {
    return { ok: false as const, error: "missing" as const };
  }
  if ((registration.codeSentCount ?? 0) >= CODE_MAX_SENDS) {
    return { ok: false as const, error: "max" as const };
  }
  if (
    registration.codeSentAt &&
    Date.now() - new Date(registration.codeSentAt).getTime() < CODE_RESEND_MS
  ) {
    return { ok: false as const, error: "wait" as const };
  }
  const code = generateEmailCode();
  const next = withCode(registration, code, (registration.codeSentCount ?? 0) + 1);
  await store.update(id, {
    codeHash: next.codeHash,
    codeExpiresAt: next.codeExpiresAt,
    codeAttempts: 0,
    codeSentCount: next.codeSentCount,
    codeSentAt: next.codeSentAt,
  });
  return { ok: true as const, registration: next, code };
}

export function updateRegistration(id: string, patch: RegistrationPatch) {
  return store.update(id, patch);
}

export function findByStripeSession(sessionId: string) {
  return store.find("stripeSessionId", sessionId);
}

export function findById(id: string) {
  return store.find("id", id);
}

export function toCsv(rows: Registration[]) {
  const headers = [
    "id",
    "createdAt",
    "status",
    "firstName",
    "lastName",
    "email",
    "phone",
    "level",
    "doubles",
    "doublesPartner",
    "training",
    "aperitif",
    "photoConsent",
    "club",
    "amountChf",
  ];
  const escape = (value: string | number | boolean) => {
    const s = String(value);
    if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
    return s;
  };
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h as keyof Registration] as string | number | boolean)).join(",")),
  ];
  return lines.join("\n");
}
