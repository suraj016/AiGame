export default function Sidebar({ summary, stats }) {
  return (
    <aside className="game-sidebar" aria-label="Memory and settings">
      <section className="game-sidebar__panel">
        <h2 className="game-sidebar__title">Memory</h2>
        <p className="game-sidebar__meta">Turns: {stats.turns}</p>
        <p className="game-sidebar__meta">Narration words: {stats.words}</p>
        <p className="game-sidebar__summary">
          {summary || "Session memory will appear here as you play."}
        </p>
      </section>

      <section className="game-sidebar__panel">
        <h2 className="game-sidebar__title">Settings</h2>
        <p className="game-sidebar__summary">
          Keep responses concise and cinematic. Auth and profile features are intentionally
          deferred for now.
        </p>
      </section>
    </aside>
  );
}
