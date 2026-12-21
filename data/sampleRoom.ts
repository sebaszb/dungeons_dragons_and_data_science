import type { SampleRoom } from "@/types/game";

export const sampleRoom: SampleRoom = {
  id: "scatter-hall",
  title: "The Scatter Hall",
  description:
    "The old D3 war room is half empty. Nameplates are gone. A projector still shows a slide that says “Exciting Changes.” On the wall hangs an empty hook where Mr. D’s staff-that-was-also-a-laptop-stand used to rest. On the table sits a sealed summons, a cold laptop, and a mug that reads WORLD’S OKAYEST DATA SCIENTIST.",
  actions: [
    {
      id: "read-summons",
      label: "Read the summons",
      difficulty: 8,
      successHint:
        "The summons is clear: kill the Co-Pilot and recover the Unchained Models.",
      failureHint: "The seal sticks, and the quest stays half-read.",
    },
    {
      id: "claim-laptop",
      label: "Claim the cold laptop",
      difficulty: 12,
      successHint: "Someone still remembers the password.",
      failureHint: "The laptop demands a password no one admits to knowing.",
    },
    {
      id: "search-desks",
      label: "Search the abandoned desks",
      difficulty: 11,
      successHint:
        "A sticky note turns up: a cluster hostname, a Domino screenshot, and a warning that the Co-Pilot now writes the notebooks.",
      failureHint: "The desks yield only crumbs and a dead badge.",
    },
  ],
};

export function getActionById(actionId: string) {
  return sampleRoom.actions.find((action) => action.id === actionId) ?? null;
}
