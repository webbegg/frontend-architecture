# daisyUI Button prototype: evidence

The measurements behind [ADR 0012](../../adr/0012-tailwind-variants-recipes-stay-daisyui-not-adopted.md), which decided not to adopt daisyUI (map #34, decision #39).

- [`parity.md`](./parity.md): the measured differences between the recipe Button and the daisyUI Button, in both apps, light and dark.
- Screenshots: [React light](./react-light.png), [React dark](./react-dark.png), [Vue light](./vue-light.png), [Vue dark](./vue-dark.png). The columns are the recipe Button, the daisyUI Button, and the same two disabled.

The prototype code was removed with the decision. To rerun it, check out commit 9876999 (#45). Start both apps (`pnpm dev`), then run `pnpm --filter @repo/e2e exec node scripts/button-parity.mjs`.
