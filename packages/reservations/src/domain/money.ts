// Closed currency union — deliberately parallel to any future contracts enum
// (domain never imports contracts, §5). Multi-currency is out of scope, so a
// single member today; modeled as a union so adding one later is a one-line
// change, not a reshape.
export const CURRENCIES = ["EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];

// Amounts are integer minor units (cents) — money math never touches floats.
export interface Money {
  amountMinorUnits: number;
  currency: Currency;
}

// Whole-number factor only (a nights count), so the product stays an integer.
export function multiplyMoney(money: Money, factor: number): Money {
  return {
    amountMinorUnits: money.amountMinorUnits * factor,
    currency: money.currency,
  };
}
