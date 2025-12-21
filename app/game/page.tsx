'use client';

import { useState } from "react";
import Image from "next/image";

export default function GamePage() {
  const [name, setName] = useState("");
  const [character, setCharacter] = useState<string | null>(null);

  return (
    <main style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.title}>Assemble Your Adventurer</h1>

        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={styles.input}
        />

        <div style={styles.characterGrid}>
          <CharacterCard
            id="human"
            label="Human (Sword)"
            image="/characters/human.jpg"
            selected={character === "human"}
            onClick={() => setCharacter("human")}
          />
          <CharacterCard
            id="dwarf"
            label="Dwarf (Axe)"
            image="/characters/dwarf.jpg"
            selected={character === "dwarf"}
            onClick={() => setCharacter("dwarf")}
          />
          <CharacterCard
            id="elf"
            label="Elf (Bow)"
            image="/characters/elf.jpg"
            selected={character === "elf"}
            onClick={() => setCharacter("elf")}
          />
        </div>

        <button
          style={{
            ...styles.joinButton,
            opacity: name && character ? 1 : 0.5,
            cursor: name && character ? "pointer" : "not-allowed",
          }}
          disabled={!name || !character}
          onClick={() => {
            console.log("Joining party:", { name, character });
          }}
        >
          Join Party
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
  id: string;
  label: string;
  image: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        ...styles.card,
        borderColor: selected ? "#00ff00" : "#003300",
        backgroundColor: selected ? "#001a00" : "transparent",
      }}
    >
      <div style={styles.imageWrapper}>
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

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    backgroundColor: "#000000",
    color: "#00ff00",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "monospace",
  },
  content: {
    width: "360px",
    textAlign: "center",
  },
  title: {
    fontSize: "1.8rem",
    marginBottom: "1.5rem",
  },
  input: {
    width: "100%",
    padding: "0.5rem",
    marginBottom: "1.5rem",
    backgroundColor: "black",
    border: "1px solid #00ff00",
    color: "#00ff00",
    fontFamily: "monospace",
  },
  characterGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "0.75rem",
    marginBottom: "1.5rem",
  },
  card: {
    border: "1px solid #003300",
    padding: "0.5rem",
    cursor: "pointer",
    fontSize: "0.85rem",
  },
  imageWrapper: {
    position: "relative",
    width: "100%",
    aspectRatio: "1 / 1",
    marginBottom: "0.5rem",
    overflow: "hidden",
  },
  joinButton: {
    width: "100%",
    border: "1px solid #00ff00",
    backgroundColor: "transparent",
    color: "#00ff00",
    padding: "0.75rem",
    fontSize: "1rem",
    fontFamily: "monospace",
  },
};

