import type { AgeGroupId } from "./config";

export type RegistrationStatus = "pending" | "paid" | "cancelled" | "demo";

export type Registration = {
  id: string;
  createdAt: string;
  status: RegistrationStatus;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  ageGroup: AgeGroupId;
  singles: boolean;
  doubles: boolean;
  doublesPartner: string;
  aperitif: boolean;
  club: string;
  amountChf: number;
  stripeSessionId?: string;
  paidAt?: string;
};

export type RegistrationInput = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  ageGroup: AgeGroupId;
  singles: boolean;
  doubles: boolean;
  doublesPartner?: string;
  aperitif: boolean;
  club?: string;
};
