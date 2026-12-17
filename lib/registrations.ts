import { neon } from "@neondatabase/serverless";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { tournament } from "./config";
import { computeAmount } from "./pricing";
import type { Registration, RegistrationInput, RegistrationStatus } from "./types";

const PENDING_TTL_MS = 60 * 60 * 1000;

export type RegistrationPatch = Partial<Pick<Registration, "status" | "stripeSessionId" | "paidAt">>;

type Store = {
  countTaken(): Promise<number>;
  list(): Promise<Registration[]>;
  insertIfRoom(registration: Registration): Promise<boolean>;
  update(id: string, patch: RegistrationPatch): Promise<Registration | null>;
  find(key: "id" | "stripeSessionId", value: string): Promise<Registration | null>;
};

export type Sql = (
  strings: TemplateStringsArray,
  ...values: unknown[]
) => Promise<Record<string, unknown>[]>;

// Local development without DATABASE_URL. Vercel functions cannot write to the project folder.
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

async function readRows(): Promise<Registration[]> {
  try {
    const parsed = JSON.parse(await readFile(DATA_PATH, "utf8")) as { registrations?: unknown };
    if (!Array.isArray(parsed.registrations)) return [];
    return (parsed.registrations as Registration[]).map((r) => ({
      ...r,
      level: r.level ?? "",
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
    aperitif: Boolean(r.aperitif),
    photoConsent: Boolean(r.photo_consent),
    club: String(r.club ?? ""),
    amountChf: Number(r.amount_chf),
    stripeSessionId: r.stripe_session_id ? String(r.stripe_session_id) : undefined,
    paidAt: r.paid_at ? toIso(r.paid_at) : undefined,
  };
}

export function postgresStore(sql: Sql): Store {
  let ready: Promise<unknown> | null = null;
  // age_group and singles are kept (nullable) so rows from the earlier format still load.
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
        aperitif boolean not null,
        photo_consent boolean not null default false,
        club text not null default '',
        amount_chf integer not null,
        stripe_session_id text,
        paid_at timestamptz
      )
    `;
    await sql`alter table registrations add column if not exists level text not null default ''`;
    await sql`alter table registrations add column if not exists photo_consent boolean not null default false`;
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
          doubles, doubles_partner, aperitif, photo_consent, club, amount_chf
        )
        select
          ${r.id}, ${r.createdAt}::timestamptz, ${r.status}, ${r.firstName}, ${r.lastName},
          ${r.email}, ${r.phone}, ${r.level}, ${r.doubles}, ${r.doublesPartner},
          ${r.aperitif}, ${r.photoConsent}, ${r.club}, ${r.amountChf}
        where (
          select count(*) from registrations
          where status in ('paid', 'demo', 'confirmed')
            or (status = 'pending' and created_at > now() - interval '1 hour')
        ) < ${tournament.capacity}
        returning id
      `;
      return rows.length > 0;
    },
    async update(id, patch) {
      await init();
      const [row] = await sql`
        update registrations set
          status = coalesce(${patch.status ?? null}, status),
          stripe_session_id = coalesce(${patch.stripeSessionId ?? null}, stripe_session_id),
          paid_at = coalesce(${patch.paidAt ?? null}::timestamptz, paid_at)
        where id = ${id}
        returning *
      `;
      return row ? fromRow(row) : null;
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
