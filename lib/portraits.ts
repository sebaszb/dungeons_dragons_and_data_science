import type { PortraitId } from "@/types/game";

export const PORTRAITS: { id: PortraitId; label: string; image: string }[] = [
  { id: "human", label: "PySpark Ranger", image: "/characters/human.jpg" },
  { id: "dwarf", label: "SQL Cleric", image: "/characters/dwarf.jpg" },
  { id: "elf", label: "Pandas Mystic", image: "/characters/elf.jpg" },
];

export function isPortraitId(value: string | null | undefined): value is PortraitId {
  return value === "human" || value === "dwarf" || value === "elf";
}
