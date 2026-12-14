# tailwind-variants recipes stay the UI vocabulary; daisyUI is not adopted

**Status:** Accepted

Both apps style their kits from one framework-free source: `@repo/ui`'s `tailwind-variants` recipes over the `theme.css` tokens. Map #34 asked whether [daisyUI](https://daisyui.com), a pure-CSS Tailwind plugin, should replace that as the common UI vocabulary across React and Vue. It set four bars, proven on the Button only: the same class string in both apps, visual parity with today's Button, less shared code, and the blind-kit boundary holding.

Research #35 found daisyUI's theme can be driven from the existing tokens. #36 wired that theme into `theme.css`. #37 and #38 then built a daisyUI Button in each app beside the recipe Button. A Playwright script measured the computed styles of both at rest, on hover, on keyboard focus and disabled, in light and dark. The report and screenshots are in [`docs/prototypes/daisyui-button/`](../prototypes/daisyui-button/); the prototype code is in commit 9876999 (#45).

**Decision: do not adopt daisyUI. The `tailwind-variants` recipes stay the UI vocabulary, and daisyUI is removed.**

| Bar | Result |
| --- | --- |
| Same class string in both apps | Met: identical class strings and computed styles in every tone, size, state and theme. Today's recipes already meet it, since both apps call the same recipe. |
| Visual parity | Not met. Rest colors, radius and the sm and md heights match. Font weight (600 vs 500), sm and lg type, the lg height and padding, hover (darken vs fade), disabled (grey-out vs half opacity), and the neutral border and focus ring all differ. |
| Less shared code | Not met: about 54 lines of theme mapping, plugin setup and class map replace a 16-line recipe. Each app's CSS grows from about 4.4 to 8.4 KB gzipped, because daisyUI emits components for words like `table` or `status` found anywhere in the scanned sources. |
| Boundary holds | Met: daisyUI stayed behind `@repo/ui` and lint was green. |

The two bars daisyUI would have to win are the two it lost. Matching today's look means overriding daisyUI's per-size and per-state internals in `theme.css`, which grows the code it was meant to shrink. Taking daisyUI's own look instead is a redesign, which this map did not set out to make.

## Considered Options

- **Keep the recipes (chosen):** no new dependency, one source of class strings for both frameworks already, and no change to the design.
- **Adopt daisyUI, tuned to today's look:** a shared vocabulary of ready components, at the cost of overrides that track daisyUI's internals across upgrades.
- **Adopt daisyUI's own look:** the least code per component, but a visible redesign and a migration of the whole kit.

## Consequences

- The daisyUI plugin, the mapped theme, the `@repo/ui/daisy` class map, the prototype Buttons and pages, and the parity script are removed. `theme.css` is back to its 0.1.0 state.
- The map's other bar still holds without daisyUI: framework code stays in the apps, and the only shared styling is framework-free recipes and tokens.
- Two facts are recorded for any later attempt:
  - daisyUI's mapped theme must declare its structural variables (`--border`, `--depth`, `--size-field` and the rest). Without them its declarations are invalid, and a button falls back to a 3px currentColor border.
  - daisyUI resolves its `--color-*` variables at `:root`. Dark mode reaches it only when switched on the root element; a dark section inside a light page stays light.
- Revisit only for a deliberate redesign, or if the kit grows components (modals, menus, tables) whose behavior daisyUI provides and the recipes do not.
