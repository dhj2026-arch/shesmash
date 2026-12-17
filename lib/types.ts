import type { LevelId } from "./config";

export type RegistrationStatus =
  | "pending"
  | "paid"
  | "cancelled"
  | "demo"
  | "confirmed"
  | "unverified";

export type Registration = {
  id: string;
  createdAt: string;
  status: RegistrationStatus;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  // Empty for apéro-only registrations.
  level: LevelId | "";
  doubles: boolean;
  doublesPartner: string;
  aperitif: boolean;
  photoConsent: boolean;
  club: string;
  amountChf: number;
  stripeSessionId?: string;
  paidAt?: string;
  codeHash?: string;
  codeExpiresAt?: string;
  codeAttempts?: number;
  codeSentCount?: number;
  codeSentAt?: string;
};

export type RegistrationInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  level: LevelId | "";
  doubles: boolean;
  doublesPartner?: string;
  aperitif: boolean;
  photoConsent: boolean;
  club?: string;
};
