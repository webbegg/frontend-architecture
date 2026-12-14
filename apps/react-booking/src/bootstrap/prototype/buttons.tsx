import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Button, DaisyButton } from "../../ui";

// Side-by-side grid for the daisyUI Button prototype (#37): every tone and size,
// today's recipe Button next to the daisyUI one. packages/e2e's
// button-parity script finds them by the pair-* and variant-* classes.
const tones = ["primary", "neutral"] as const;
const sizes = ["sm", "md", "lg"] as const;

function Grid() {
  return (
    <main style={{ padding: 24, display: "grid", gap: 16 }}>
      <h1 style={{ fontWeight: 600 }}>React · recipe vs daisyUI</h1>
      <div style={{ display: "flex", gap: 16, opacity: 0.7 }}>
        <code style={{ width: 120 }} />
        {["recipe", "daisyUI", "recipe off", "daisyUI off"].map((h) => (
          <code key={h} style={{ width: 110 }}>
            {h}
          </code>
        ))}
      </div>
      {tones.map((tone) =>
        sizes.map((size) => (
          <div
            key={`${tone}-${size}`}
            className={`pair-${tone}-${size}`}
            style={{ display: "flex", gap: 16, alignItems: "center" }}
          >
            <code style={{ width: 120 }}>
              {tone} {size}
            </code>
            <span className="variant-recipe">
              <Button tone={tone} size={size}>
                Book now
              </Button>
            </span>
            <span className="variant-daisy">
              <DaisyButton tone={tone} size={size}>
                Book now
              </DaisyButton>
            </span>
            <span className="variant-recipe-disabled">
              <Button tone={tone} size={size} disabled>
                Book now
              </Button>
            </span>
            <span className="variant-daisy-disabled">
              <DaisyButton tone={tone} size={size} disabled>
                Book now
              </DaisyButton>
            </span>
          </div>
        )),
      )}
    </main>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");
createRoot(root).render(
  <StrictMode>
    <Grid />
  </StrictMode>,
);
