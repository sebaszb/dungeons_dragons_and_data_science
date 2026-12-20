import type { CSSProperties } from "react";

export const theme = {
  container: {
    backgroundColor: "#000000",
    color: "#00ff00",
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "monospace",
    padding: "1.5rem",
  } satisfies CSSProperties,
  panel: {
    width: "100%",
    maxWidth: "420px",
    textAlign: "center",
  } satisfies CSSProperties,
  widePanel: {
    width: "100%",
    maxWidth: "760px",
  } satisfies CSSProperties,
  title: {
    fontSize: "1.8rem",
    marginBottom: "1.25rem",
  } satisfies CSSProperties,
  input: {
    width: "100%",
    padding: "0.5rem",
    marginBottom: "0.75rem",
    backgroundColor: "black",
    border: "1px solid #00ff00",
    color: "#00ff00",
    fontFamily: "monospace",
    boxSizing: "border-box",
  } satisfies CSSProperties,
  button: {
    width: "100%",
    border: "1px solid #00ff00",
    backgroundColor: "transparent",
    color: "#00ff00",
    padding: "0.75rem",
    fontSize: "1rem",
    fontFamily: "monospace",
    cursor: "pointer",
  } satisfies CSSProperties,
  muted: {
    color: "#66cc66",
    fontSize: "0.9rem",
  } satisfies CSSProperties,
  error: {
    color: "#ff6666",
    marginBottom: "0.75rem",
  } satisfies CSSProperties,
};
