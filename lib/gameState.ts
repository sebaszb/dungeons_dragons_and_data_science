import { sampleRoom } from "@/data/sampleRoom";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ActionLogEntry, AdventureState, PartyMember } from "@/types/game";

export async function loadAdventureState(adventureId: string) {
  const admin = createAdminClient();

  const { data: adventure, error: adventureError } = await admin
    .from("adventures")
    .select("id, invite_code, host_id, status, current_turn_user_id")
    .eq("id", adventureId)
    .maybeSingle();

  if (adventureError) {
    throw new Error(adventureError.message);
  }
  if (!adventure) {
    return null;
  }

  const { data: party, error: partyError } = await admin
    .from("party_members")
    .select("user_id, display_name, portrait, turn_order")
    .eq("adventure_id", adventureId)
    .order("turn_order", { ascending: true });

  if (partyError) {
    throw new Error(partyError.message);
  }

  const { data: log, error: logError } = await admin
    .from("action_log")
    .select(
      "id, user_id, display_name, action_id, action_label, flavor_text, dice_roll, difficulty, success, narration, created_at"
    )
    .eq("adventure_id", adventureId)
    .order("created_at", { ascending: true });

  if (logError) {
    throw new Error(logError.message);
  }

  const state: AdventureState = {
    ...adventure,
    party: (party ?? []) as PartyMember[],
    log: (log ?? []) as ActionLogEntry[],
    room: sampleRoom,
  };

  return state;
}

export async function isPartyMember(adventureId: string, userId: string) {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("party_members")
    .select("user_id")
    .eq("adventure_id", adventureId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return Boolean(data);
}
