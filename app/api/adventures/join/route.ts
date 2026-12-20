import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isPartyMember, loadAdventureState } from "@/lib/gameState";
import { normalizeInviteCode } from "@/lib/invite";
import { isPortraitId } from "@/lib/portraits";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_PARTY_SIZE = 4;

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const body = await request.json().catch(() => null);
  const displayName = String(body?.displayName ?? "").trim();
  const portrait = String(body?.portrait ?? "");
  const inviteCode = normalizeInviteCode(String(body?.inviteCode ?? ""));

  if (!displayName) {
    return NextResponse.json({ error: "Enter a display name." }, { status: 400 });
  }
  if (!isPortraitId(portrait)) {
    return NextResponse.json({ error: "Choose a portrait." }, { status: 400 });
  }
  if (!inviteCode) {
    return NextResponse.json({ error: "Enter an invite code." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: adventure, error } = await admin
    .from("adventures")
    .select("id, current_turn_user_id")
    .eq("invite_code", inviteCode)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!adventure) {
    return NextResponse.json({ error: "No adventure found for that invite code." }, { status: 404 });
  }

  if (await isPartyMember(adventure.id, auth.user.id)) {
    const state = await loadAdventureState(adventure.id);
    return NextResponse.json(state);
  }

  const { data: party, error: partyError } = await admin
    .from("party_members")
    .select("turn_order")
    .eq("adventure_id", adventure.id)
    .order("turn_order", { ascending: false });

  if (partyError) {
    return NextResponse.json({ error: partyError.message }, { status: 500 });
  }

  if ((party ?? []).length >= MAX_PARTY_SIZE) {
    return NextResponse.json(
      { error: "This adventure already has 4 players." },
      { status: 400 }
    );
  }

  const nextOrder = party && party.length > 0 ? party[0].turn_order + 1 : 0;
  const { error: joinError } = await admin.from("party_members").insert({
    adventure_id: adventure.id,
    user_id: auth.user.id,
    display_name: displayName.slice(0, 40),
    portrait,
    turn_order: nextOrder,
  });

  if (joinError) {
    return NextResponse.json({ error: joinError.message }, { status: 500 });
  }

  if (!adventure.current_turn_user_id) {
    await admin
      .from("adventures")
      .update({ current_turn_user_id: auth.user.id, updated_at: new Date().toISOString() })
      .eq("id", adventure.id);
  }

  const state = await loadAdventureState(adventure.id);
  return NextResponse.json(state);
}
