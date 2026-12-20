import type { PortraitId } from "@/types/game";

export const PORTRAITS: { id: PortraitId; label: string; image: string }[] = [
  { id: "human", label: "Human (Sword)", image: "/characters/human.jpg" },
  { id: "dwarf", label: "Dwarf (Axe)", image: "/characters/dwarf.jpg" },
  { id: "elf", label: "Elf (Bow)", image: "/characters/elf.jpg" },
];

export function isPortraitId(value: string | null | undefined): value is PortraitId {
  return value === "human" || value === "dwarf" || value === "elf";
}
