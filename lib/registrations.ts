import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { tournament } from "./config";
import { computeAmount } from "./pricing";
import type { Registration, RegistrationInput, RegistrationStatus } from "./types";

const DATA_PATH = path.join(process.cwd(), "data", "registrations.json");
const PENDING_TTL_MS = 60 * 60 * 1000;

type Store = { registrations: Registration[] };

let writeQueue: Promise<void> = Promise.resolve();

async function readStore(): Promise<Store> {
  try {
    const raw = await readFile(DATA_PATH, "utf8");
    const parsed = JSON.parse(raw) as Store;
    if (!Array.isArray(parsed.registrations)) return { registrations: [] };
    return parsed;
  } catch {
    return { registrations: [] };
  }
}

async function writeStore(store: Store) {
  await mkdir(path.dirname(DATA_PATH), { recursive: true });
  await writeFile(DATA_PATH, JSON.stringify(store, null, 2), "utf8");
}

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = writeQueue.then(fn, fn);
  writeQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

function occupiesSpot(reg: Registration, now = Date.now()) {
  if (reg.status === "paid" || reg.status === "demo") return true;
  if (reg.status === "pending") {
    return now - new Date(reg.createdAt).getTime() < PENDING_TTL_MS;
  }
  return false;
}

export async function getStats() {
  const store = await readStore();
  const taken = store.registrations.filter((r) => occupiesSpot(r)).length;
  return {
    capacity: tournament.capacity,
    taken,
    remaining: Math.max(0, tournament.capacity - taken),
  };
}

export async function listRegistrations() {
  const store = await readStore();
  return [...store.registrations].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createRegistration(
  input: RegistrationInput,
  status: RegistrationStatus = "pending",
) {
  return withLock(async () => {
    const store = await readStore();
    const taken = store.registrations.filter((r) => occupiesSpot(r)).length;
    if (taken >= tournament.capacity) {
      throw new Error("COMPLET");
    }
    const registration: Registration = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      ageGroup: input.ageGroup,
      singles: input.singles,
      doubles: input.doubles,
      doublesPartner: input.doublesPartner ?? "",
      aperitif: input.aperitif,
      club: input.club ?? "",
      amountChf: computeAmount(input),
    };
    store.registrations.push(registration);
    await writeStore(store);
    return registration;
  });
}

export async function updateRegistration(id: string, patch: Partial<Registration>) {
  return withLock(async () => {
    const store = await readStore();
    const index = store.registrations.findIndex((r) => r.id === id);
    if (index === -1) return null;
    store.registrations[index] = { ...store.registrations[index], ...patch };
    await writeStore(store);
    return store.registrations[index];
  });
}

export async function findByStripeSession(sessionId: string) {
  const store = await readStore();
  return store.registrations.find((r) => r.stripeSessionId === sessionId) ?? null;
}

export async function findById(id: string) {
  const store = await readStore();
  return store.registrations.find((r) => r.id === id) ?? null;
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
    "ageGroup",
    "singles",
    "doubles",
    "doublesPartner",
    "aperitif",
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
