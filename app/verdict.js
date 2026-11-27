// Small helpers for the deal board: money, discounts, and the verdict that
// turns a price pair into an honest signal. The verdict bands are set here
// and used by both the card and the detail view, so a deal can never show a
// different verdict in two places.

import { VERDICTS } from "./deals.js";

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

export function discountPercent(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function saving(deal) {
  return deal.usual - deal.sale;
}

// A deal is a "new low" only when a source reported it as an all-time low;
// the band below decides the rest from the size of the cut alone.
export function verdictOf(deal) {
  if (deal.verdict === "new-low") return VERDICTS["new-low"];
  const pct = discountPercent(deal);
  if (pct >= 30) return VERDICTS.strong;
  if (pct >= 15) return VERDICTS.good;
  return VERDICTS.routine;
}

export function verdictKey(deal) {
  if (deal.verdict === "new-low") return "new-low";
  const pct = discountPercent(deal);
  if (pct >= 30) return "strong";
  if (pct >= 15) return "good";
  return "routine";
}

export function checkedLabel(iso) {
  const date = new Date(iso);
  return (
    date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }) +
    " · " +
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "UTC",
    }) +
    " UTC"
  );
}

export function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
