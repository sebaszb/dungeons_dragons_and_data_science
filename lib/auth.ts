import { NextResponse } from "next/server";
import { isServerSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  if (!isServerSupabaseConfigured()) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Supabase is not configured on the server." },
        { status: 503 }
      ),
    };
  }

  const supabase = createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      user: null,
      error: NextResponse.json({ error: "You must be logged in." }, { status: 401 }),
    };
  }

  return { user, error: null };
}
