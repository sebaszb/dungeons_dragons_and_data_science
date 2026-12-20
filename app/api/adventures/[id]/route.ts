import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { isPartyMember, loadAdventureState } from "@/lib/gameState";

export async function GET(
  _request: Request,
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

  return NextResponse.json(state);
}
