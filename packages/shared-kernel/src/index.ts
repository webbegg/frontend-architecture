// ONLY what the walking-skeleton slice consumes (§3): the branding utility.
declare const brand: unique symbol;

export type Brand<T, B extends string> = T & { readonly [brand]: B };
