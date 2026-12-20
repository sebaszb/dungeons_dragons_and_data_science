import { NextResponse } from "next/server";
import { getActionById } from "@/data/sampleRoom";
import { nextTurnUserId } from "@/engine/advanceTurn";
import { isSuccess, rollD20 } from "@/engine/dice";
import { requireUser } from "@/lib/auth";
import { isPartyMember, loadAdventureState } from "@/lib/gameState";
import { narrateTurn } from "@/lib/narrator";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const member = await isPartyMember(params.id, auth.user.id);
  if (!member) {
    return NextResponse.json(
      { error: "You are not in this adventure." },
      { status: 403 }
    );
  }

  const state = await loadAdventureState(params.id);
  if (!state) {
    return NextResponse.json({ error: "Adventure not found." }, { status: 404 });
  }

  if (state.current_turn_user_id !== auth.user.id) {
    return NextResponse.json({ error: "It is not your turn." }, { status: 403 });
  }

  const body = await request.json().catch(() => null);
  const actionId = String(body?.actionId ?? "");
  const flavorText = String(body?.flavorText ?? "").trim().slice(0, 200);
  const action = getActionById(actionId);

  if (!action) {
    return NextResponse.json({ error: "Choose a valid action." }, { status: 400 });
  }

  const actor = state.party.find((player) => player.user_id === auth.user!.id);
  const diceRoll = rollD20();
  const success = isSuccess(diceRoll, action.difficulty);
  const narration = narrateTurn({
    actionLabel: action.label,
    success,
  });
  const nextUserId = nextTurnUserId(state.party, auth.user.id);

  const admin = createAdminClient();
  const { data: updated, error: turnError } = await admin
    .from("adventures")
    .update({
      current_turn_user_id: nextUserId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", params.id)
    .eq("current_turn_user_id", auth.user.id)
    .select("id")
    .maybeSingle();

  if (turnError) {
    return NextResponse.json({ error: turnError.message }, { status: 500 });
  }
  if (!updated) {
    return NextResponse.json(
      { error: "The turn already moved on. Refresh and try again." },
      { status: 409 }
    );
  }

  const { error: logError } = await admin.from("action_log").insert({
    adventure_id: params.id,
    user_id: auth.user.id,
    display_name: actor?.display_name ?? "Adventurer",
    action_id: action.id,
    action_label: action.label,
    flavor_text: flavorText || null,
    dice_roll: diceRoll,
    difficulty: action.difficulty,
    success,
    narration,
  });

  if (logError) {
    await admin
      .from("adventures")
      .update({
        current_turn_user_id: auth.user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", params.id);
    return NextResponse.json({ error: logError.message }, { status: 500 });
  }

  const nextState = await loadAdventureState(params.id);
  return NextResponse.json(nextState);
}
