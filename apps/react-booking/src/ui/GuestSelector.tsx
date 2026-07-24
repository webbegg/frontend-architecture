import { guestSelectorRecipe } from "@repo/ui/recipes";

import { Icon } from "./Icon.js";

export interface GuestSelectorValue {
  adults: number;
  children: number;
  rooms: number;
}

export interface GuestSelectorProps {
  value: GuestSelectorValue;
  onChange: (value: GuestSelectorValue) => void;
}

const ROWS: ReadonlyArray<{
  key: keyof GuestSelectorValue;
  label: string;
  min: number;
}> = [
  { key: "adults", label: "Adults", min: 1 },
  { key: "children", label: "Children", min: 0 },
  { key: "rooms", label: "Rooms", min: 1 },
];

export function GuestSelector({ value, onChange }: GuestSelectorProps) {
  const {
    root,
    row,
    label,
    controls,
    stepper,
    value: valueSlot,
  } = guestSelectorRecipe();

  return (
    <div className={root()}>
      {ROWS.map((config) => {
        const current = value[config.key];
        return (
          <div key={config.key} className={row()}>
            <span className={label()}>{config.label}</span>
            <div className={controls()}>
              <button
                type="button"
                className={stepper()}
                aria-label={`Decrease ${config.label.toLowerCase()}`}
                disabled={current <= config.min}
                onClick={() =>
                  onChange({ ...value, [config.key]: current - 1 })
                }
              >
                <Icon name="minus" size="sm" />
              </button>
              <span className={valueSlot()}>{current}</span>
              <button
                type="button"
                className={stepper()}
                aria-label={`Increase ${config.label.toLowerCase()}`}
                onClick={() =>
                  onChange({ ...value, [config.key]: current + 1 })
                }
              >
                <Icon name="plus" size="sm" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
