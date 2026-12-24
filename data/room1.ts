import type { Room } from "@/types/game";

export const room1: Room = {
  id: "main-lobby",
  title: "The Main Lobby",
  description:
    "The heroes arrive at the kingdom's intelligence building and step into the main lobby. The MS Co-Pilot has already passed through. The bodies of the LXE servers and Domino lie on the ground, dead, covered with slop code and spaghetti code. As the party moves through the lobby, something shifts in the dark. They cannot see it, but they are definitely being watched.",
  image: "/rooms/main-lobby.png",
  actions: [
    {
      id: "search-slop-code",
      label: "Search the slop code and spaghetti code",
      difficulty: 10,
      successHint:
        "Under the mess, a torn log shows Allie was dragged toward the inner halls.",
      failureHint:
        "The code tangles around their hands. They learn only that the old stack is dead.",
    },
    {
      id: "follow-copilot-trail",
      label: "Follow the Co-Pilot's trail",
      difficulty: 12,
      successHint:
        "Scorch marks and auto-completed comments lead deeper into the building.",
      failureHint:
        "The trail loops back to a locked door that asks for a badge no one still has.",
    },
    {
      id: "spot-watcher",
      label: "Try to spot the watcher",
      difficulty: 13,
      successHint:
        "A license wraith flickers by the reception desk, asking for credentials in a voice like a login prompt.",
      failureHint:
        "The watched feeling grows. A badge reader blinks, then goes dark.",
    },
  ],
};

export function getActionById(actionId: string) {
  return room1.actions.find((action) => action.id === actionId) ?? null;
}
