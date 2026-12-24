"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { openingCrawl } from "@/data/story";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/client";
import { theme } from "@/lib/theme";
import type { AdventureState } from "@/types/game";

export default function AdventurePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const adventureId = params.id;
  const configured = isSupabaseConfigured();
  const [state, setState] = useState<AdventureState | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [actionId, setActionId] = useState("");
  const [flavorText, setFlavorText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [showCrawl, setShowCrawl] = useState(true);

  const loadState = useCallback(async () => {
    const response = await fetch(`/api/adventures/${adventureId}`);
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      setError(payload.error || "Could not load the adventure.");
      return;
    }
    setError("");
    setState(payload);
  }, [adventureId]);

  useEffect(() => {
    const seen = sessionStorage.getItem(`crawl-${adventureId}`);
    setShowCrawl(!seen);
  }, [adventureId]);

  useEffect(() => {
    if (!configured) {
      setError("Add the Supabase keys to .env.local first.");
      return;
    }

    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
    });
    loadState();

    const channel = supabase
      .channel(`adventure-${adventureId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "adventures",
          filter: `id=eq.${adventureId}`,
        },
        () => {
          loadState();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "party_members",
          filter: `adventure_id=eq.${adventureId}`,
        },
        () => {
          loadState();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "action_log",
          filter: `adventure_id=eq.${adventureId}`,
        },
        () => {
          loadState();
        }
      )
      .subscribe();

    const onFocus = () => {
      loadState();
    };
    window.addEventListener("focus", onFocus);

    return () => {
      window.removeEventListener("focus", onFocus);
      supabase.removeChannel(channel);
    };
  }, [adventureId, configured, loadState]);

  const currentPlayer = useMemo(() => {
    if (!state) return null;
    return (
      state.party.find((member) => member.user_id === state.current_turn_user_id) ??
      null
    );
  }, [state]);

  const myTurn = Boolean(userId && state?.current_turn_user_id === userId);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!actionId) {
      setError("Choose an action.");
      return;
    }
    setBusy(true);
    const response = await fetch(`/api/adventures/${adventureId}/turn`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actionId, flavorText }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(payload.error || "Could not take that action.");
      return;
    }
    setFlavorText("");
    setActionId("");
    setState(payload);
  }

  function enterHall() {
    sessionStorage.setItem(`crawl-${adventureId}`, "seen");
    setShowCrawl(false);
  }

  async function logout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <main style={{ ...theme.container, alignItems: "flex-start" }}>
      <div style={theme.widePanel}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <button
            type="button"
            onClick={() => router.push("/game")}
            style={{ ...theme.button, width: "auto", padding: "0.5rem 0.75rem" }}
          >
            Lobby
          </button>
          <button
            type="button"
            onClick={logout}
            style={{ ...theme.button, width: "auto", padding: "0.5rem 0.75rem" }}
          >
            Log out
          </button>
        </div>

        {error && <p style={theme.error}>{error}</p>}
        {!state && !error && <p>Loading adventure...</p>}

        {state && showCrawl && (
          <>
            <h1 style={theme.title}>{openingCrawl.title}</h1>
            {openingCrawl.paragraphs.map((paragraph) => (
              <p key={paragraph} style={{ lineHeight: 1.5, marginBottom: "1rem" }}>
                {paragraph}
              </p>
            ))}
            <button type="button" onClick={enterHall} style={theme.button}>
              Enter the lobby
            </button>
          </>
        )}

        {state && !showCrawl && (
          <>
            <h1 style={theme.title}>{state.room.title}</h1>
            <div
              style={{
                display: "flex",
                gap: "1rem",
                alignItems: "flex-start",
                flexWrap: "wrap",
                marginBottom: "1rem",
              }}
            >
              {state.room.image && (
                <img
                  src={state.room.image}
                  alt={state.room.title}
                  style={{
                    width: "100%",
                    maxWidth: "420px",
                    height: "auto",
                    flex: "1 1 280px",
                    border: "1px solid #003300",
                  }}
                />
              )}
              <p style={{ flex: "1 1 240px", margin: 0, lineHeight: 1.5 }}>
                {state.room.description}
              </p>
            </div>
            <p style={theme.muted}>Invite code: {state.invite_code}</p>
            <p>
              <button
                type="button"
                onClick={() => setShowCrawl(true)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#66cc66",
                  cursor: "pointer",
                  fontFamily: "monospace",
                  textDecoration: "underline",
                  padding: 0,
                }}
              >
                Read the tale again
              </button>
            </p>
            <p>
              Current turn:{" "}
              {currentPlayer ? currentPlayer.display_name : "Waiting for party"}
              {myTurn ? " (you)" : ""}
            </p>

            <h2>Party</h2>
            <ul style={{ paddingLeft: "1.2rem" }}>
              {state.party.map((member) => (
                <li key={member.user_id}>
                  {member.display_name}
                  {member.user_id === state.current_turn_user_id ? " ← turn" : ""}
                </li>
              ))}
            </ul>

            <h2>Actions</h2>
            {myTurn ? (
              <form onSubmit={onSubmit}>
                {state.room.actions.map((action) => (
                  <label
                    key={action.id}
                    style={{
                      display: "block",
                      border: `1px solid ${
                        actionId === action.id ? "#00ff00" : "#003300"
                      }`,
                      padding: "0.6rem",
                      marginBottom: "0.5rem",
                      cursor: "pointer",
                    }}
                  >
                    <input
                      type="radio"
                      name="action"
                      value={action.id}
                      checked={actionId === action.id}
                      onChange={() => setActionId(action.id)}
                      style={{ marginRight: "0.5rem" }}
                    />
                    {action.label} (difficulty {action.difficulty})
                  </label>
                ))}
                <textarea
                  placeholder="Optional flavor text, e.g. I search the slop code by badge-reader light."
                  value={flavorText}
                  onChange={(event) => setFlavorText(event.target.value)}
                  maxLength={200}
                  rows={3}
                  style={{ ...theme.input, resize: "vertical" }}
                />
                <button type="submit" style={theme.button} disabled={busy}>
                  {busy ? "Rolling..." : "Take action"}
                </button>
              </form>
            ) : (
              <p style={theme.muted}>Wait for your turn.</p>
            )}

            <h2>Log</h2>
            {state.log.length === 0 ? (
              <p style={theme.muted}>No actions yet.</p>
            ) : (
              <ol style={{ paddingLeft: "1.2rem" }}>
                {state.log.map((entry) => (
                  <li key={entry.id} style={{ marginBottom: "0.85rem" }}>
                    <div>
                      {entry.display_name}: {entry.action_label}
                      {entry.flavor_text ? ` — "${entry.flavor_text}"` : ""}
                    </div>
                    <div>
                      Roll {entry.dice_roll} vs {entry.difficulty}:{" "}
                      {entry.success ? "success" : "failure"}
                    </div>
                    <div>{entry.narration}</div>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
      </div>
    </main>
  );
}
