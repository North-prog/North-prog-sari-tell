export const SARITELL_BRAND = "Sari Tell";

export type SupportedLocale = "fa" | "en";
export type CurrencyCode = "IRR" | "IRT";

export interface ApiHealth {
  status: "ok";
  service: string;
  timestamp: string;
}
