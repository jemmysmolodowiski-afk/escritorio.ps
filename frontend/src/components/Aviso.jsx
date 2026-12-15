export function Aviso({ tipo, texto, visivel }) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        right: "1.5rem",
        bottom: "1.5rem",
        zIndex: 1000,
        maxWidth: "360px",
        backgroundColor: tipo === "erro" ? "var(--vermelho-vibrante)" : "var(--verde-folhagem)",
        color: "#fff",
        padding: "0.75rem 1rem",
        borderRadius: "8px",
        fontWeight: 600,
        boxShadow: "0 6px 20px rgba(0, 0, 0, 0.15)",
        opacity: visivel ? 1 : 0,
        transform: visivel ? "translateY(0)" : "translateY(8px)",
        transition: "opacity 0.25s ease, transform 0.25s ease",
        pointerEvents: visivel ? "auto" : "none",
      }}
    >
      {texto}
    </div>
  );
}
