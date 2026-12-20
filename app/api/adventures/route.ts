import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createInviteCode } from "@/lib/invite";
import { isPortraitId } from "@/lib/portraits";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadAdventureState } from "@/lib/gameState";

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.error || !auth.user) {
    return auth.error;
  }

  const body = await request.json().catch(() => null);
  const displayName = String(body?.displayName ?? "").trim();
  const portrait = String(body?.portrait ?? "");

  if (!displayName) {
    return NextResponse.json({ error: "Enter a display name." }, { status: 400 });
  }
  if (!isPortraitId(portrait)) {
    return NextResponse.json({ error: "Choose a portrait." }, { status: 400 });
  }

  const admin = createAdminClient();
  let adventureId: string | null = null;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const inviteCode = createInviteCode();
    const { data, error } = await admin
      .from("adventures")
      .insert({
        invite_code: inviteCode,
        host_id: auth.user.id,
        current_turn_user_id: auth.user.id,
        status: "active",
      })
      .select("id")
      .single();

    if (!error && data) {
      adventureId = data.id;
      break;
    }

    if (error && !error.message.toLowerCase().includes("duplicate")) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
  }

  if (!adventureId) {
    return NextResponse.json(
      { error: "Could not create an invite code. Try again." },
      { status: 500 }
    );
  }

  const { error: memberError } = await admin.from("party_members").insert({
    adventure_id: adventureId,
    user_id: auth.user.id,
    display_name: displayName.slice(0, 40),
    portrait,
    turn_order: 0,
  });

  if (memberError) {
    await admin.from("adventures").delete().eq("id", adventureId);
    return NextResponse.json({ error: memberError.message }, { status: 500 });
  }

  const state = await loadAdventureState(adventureId);
  return NextResponse.json(state);
}
