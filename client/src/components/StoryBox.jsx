import { useEffect, useRef } from "react";
import Message from "./Message.jsx";
import Loader from "./Loader.jsx";

export default function StoryBox({ messages, loading }) {
  const endRef = useRef(null);

  const visible = messages.filter((m) => m.visibleInChat !== false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, visible.length]);

  const showEmpty = visible.length === 0 && !loading;

  return (
    <section className="chat-box" aria-label="Story output">
      <div className="chat-box__head">
        <h2 className="chat-box__head-title">Story</h2>
      </div>
      <div className="chat-box__stream">
        {showEmpty ? (
          <p className="chat-box__empty">
            Complete setup to begin. The narrator will open your scene here.
          </p>
        ) : null}
        {visible.map((m) => (
          <Message key={m.id} {...m} />
        ))}
        {loading ? (
          <Loader label="Narrator is writing…" />
        ) : null}
        <div ref={endRef} />
      </div>
    </section>
  );
}
