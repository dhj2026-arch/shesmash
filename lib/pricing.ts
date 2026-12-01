import { tournament } from "./config";
import { getMessages, type Locale } from "./i18n";
import type { RegistrationInput } from "./types";

export function computeAmount(input: Pick<RegistrationInput, "singles" | "doubles" | "aperitif">) {
  let amount = 0;
  if (input.singles) amount += tournament.prices.singles;
  if (input.doubles) amount += tournament.prices.doubles;
  if (input.aperitif) amount += tournament.prices.aperitif;
  return amount;
}

export function lineItems(
  input: Pick<RegistrationInput, "singles" | "doubles" | "aperitif">,
  lang: Locale = "fr",
) {
  const t = getMessages(lang).schedule;
  const items: { id: string; label: string; amount: number }[] = [];
  if (input.singles) {
    items.push({ id: "singles", label: t.singles, amount: tournament.prices.singles });
  }
  if (input.doubles) {
    items.push({ id: "doubles", label: t.doubles, amount: tournament.prices.doubles });
  }
  if (input.aperitif) {
    items.push({ id: "aperitif", label: t.aperitif, amount: tournament.prices.aperitif });
  }
  return items;
}
