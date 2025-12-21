'use client'

export default function HomePage() {
  return (
    <main style={styles.container}>
      <div style={styles.content}>
        <h1 style={styles.title}>
          Welcome to D&amp;D &amp; Data Science
        </h1>

        <button
          style={styles.startButton}
          onClick={() => {
            console.log("Start Game clicked. Nothing happens yet. Patience.");
          }}
        >
          ▶ Start Game
        </button>
      </div>
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    backgroundColor: "#000000",
    color: "#00ff00",
    height: "100vh",
    width: "100vw",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "monospace",
  },
  content: {
    textAlign: "center",
  },
  title: {
    fontSize: "2rem",
    marginBottom: "2rem",
  },
  startButton: {
    backgroundColor: "transparent",
    color: "#00ff00",
    border: "1px solid #00ff00",
    padding: "0.75rem 1.5rem",
    fontSize: "1rem",
    cursor: "pointer",
  },
};

