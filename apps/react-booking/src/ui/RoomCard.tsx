import { roomCardRecipe } from "@repo/ui/recipes";

export interface RoomCardProps {
  name: string;
  description: string;
  sleepsLabel: string; // capacity fact, never availability language (ADR 0001)
  bedConfig: string;
}

export function RoomCard({
  name,
  description,
  sleepsLabel,
  bedConfig,
}: RoomCardProps) {
  const {
    root,
    header,
    name: nameSlot,
    capacity,
    bed,
    description: descriptionSlot,
  } = roomCardRecipe();

  return (
    <div className={root()}>
      <div className={header()}>
        <div className={nameSlot()}>{name}</div>
        <div className={capacity()}>{sleepsLabel}</div>
      </div>
      <div className={bed()}>{bedConfig}</div>
      <div className={descriptionSlot()}>{description}</div>
    </div>
  );
}
