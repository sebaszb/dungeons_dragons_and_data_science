"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { PORTRAITS, isPortraitId } from "@/lib/portraits";
import { createClient } from "@/lib/supabase/client";
import { theme } from "@/lib/theme";
import type { PortraitId } from "@/types/game";

export default function GamePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [character, setCharacter] = useState<PortraitId | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const configured = isSupabaseConfigured();

  async function logout() {
    if (configured) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push("/login");
    router.refresh();
  }

  async function submit(path: "/api/adventures" | "/api/adventures/join") {
    setError("");
    if (!name || !character) {
      setError("Enter a name and choose a portrait.");
      return;
    }
    if (!configured) {
      setError("Add the Supabase keys to .env.local first.");
      return;
    }

    setBusy(true);
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        displayName: name,
        portrait: character,
        inviteCode,
      }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);

    if (!response.ok) {
      setError(payload.error || "Could not enter the adventure.");
      return;
    }

    router.push(`/adventure/${payload.id}`);
  }

  return (
    <main style={theme.container}>
      <div style={{ ...theme.panel, width: "360px" }}>
        <h1 style={theme.title}>Choose your character</h1>
        {error && <p style={theme.error}>{error}</p>}

        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={theme.input}
        />

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "0.75rem",
            marginBottom: "1.5rem",
          }}
        >
          {PORTRAITS.map((portrait) => (
            <CharacterCard
              key={portrait.id}
              label={portrait.label}
              image={portrait.image}
              selected={character === portrait.id}
              onClick={() => setCharacter(portrait.id)}
            />
          ))}
        </div>

        <button
          style={{
            ...theme.button,
            opacity: name && character && !busy ? 1 : 0.5,
            cursor: name && character && !busy ? "pointer" : "not-allowed",
            marginBottom: "1rem",
          }}
          disabled={!name || !character || busy}
          onClick={() => submit("/api/adventures")}
        >
          Create adventure
        </button>

        <input
          type="text"
          placeholder="Invite code"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          style={theme.input}
        />

        <button
          style={{
            ...theme.button,
            opacity:
              name && character && inviteCode && !busy ? 1 : 0.5,
            cursor:
              name && character && inviteCode && !busy
                ? "pointer"
                : "not-allowed",
            marginBottom: "1rem",
          }}
          disabled={!name || !isPortraitId(character) || !inviteCode || busy}
          onClick={() => submit("/api/adventures/join")}
        >
          Join with invite code
        </button>

        <button
          type="button"
          onClick={logout}
          style={{
            ...theme.button,
            borderColor: "#003300",
            color: "#66cc66",
          }}
        >
          Log out
        </button>
      </div>
    </main>
  );
}

function CharacterCard({
  label,
  image,
  selected,
  onClick,
}: {
  label: string;
  image: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        border: `1px solid ${selected ? "#00ff00" : "#003300"}`,
        backgroundColor: selected ? "#001a00" : "transparent",
        padding: "0.5rem",
        cursor: "pointer",
        fontSize: "0.85rem",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
          marginBottom: "0.5rem",
          overflow: "hidden",
        }}
      >
        <Image
          src={image}
          alt={label}
          fill
          sizes="120px"
          style={{ objectFit: "cover" }}
        />
      </div>
      <div>{label}</div>
    </div>
  );
}
