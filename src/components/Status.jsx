export function Loading({ label = "Loading", cards = 0 }) {
  return (
    <div role="status" aria-live="polite">
      {cards ? (
        <div className="grid">
          {Array.from({ length: cards }, (_, i) => (
            <div key={i} className="skeleton" />
          ))}
        </div>
      ) : (
        <div className="spinner" />
      )}
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Failed({ onRetry }) {
  return (
    <div className="notice" role="alert">
      <p>Couldn’t reach PokeAPI. Check your connection and try again.</p>
      <button type="button" className="btn primary" onClick={onRetry}>Retry</button>
    </div>
  );
}
