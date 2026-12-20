import type { SampleRoom } from "@/types/game";

export const sampleRoom: SampleRoom = {
  id: "dusty-chamber",
  title: "The Dusty Chamber",
  description:
    "A forgotten stone room. Dust hangs in the air. An iron-bound chest sits against the far wall, and a goblin sleeps beside it, snoring softly.",
  actions: [
    {
      id: "open-chest",
      label: "Open the chest",
      difficulty: 12,
      successHint: "The lid gives way.",
      failureHint: "The lock holds fast.",
    },
    {
      id: "fight-goblin",
      label: "Fight the goblin",
      difficulty: 13,
      successHint: "The goblin is driven back.",
      failureHint: "The goblin wakes angry.",
    },
    {
      id: "search-room",
      label: "Search the room",
      difficulty: 10,
      successHint: "Something useful turns up in the dust.",
      failureHint: "The search turns up only dust.",
    },
  ],
};

export function getActionById(actionId: string) {
  return sampleRoom.actions.find((action) => action.id === actionId) ?? null;
}
