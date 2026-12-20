import type { PartyMember } from "@/types/game";

export function nextTurnUserId(
  party: PartyMember[],
  currentUserId: string | null
) {
  if (party.length === 0) {
    return null;
  }

  const ordered = [...party].sort((a, b) => a.turn_order - b.turn_order);
  const currentIndex = ordered.findIndex(
    (member) => member.user_id === currentUserId
  );
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % ordered.length;
  return ordered[nextIndex].user_id;
}
