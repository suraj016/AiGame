import { useEffect, useRef } from "react";
import Message from "./Message.jsx";
import Loader from "./Loader.jsx";

export default function ChatBox({ messages, loading }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="chat-box">
      <div className="chat-box__head">
        <h2 className="chat-box__head-title">Story</h2>
        <span className="chat-box__head-live">Live</span>
      </div>
      <div className="chat-box__stream">
        {messages.length === 0 && !loading ? (
          <p className="chat-box__empty">
            <strong>The story has not started yet.</strong>
            <br />
            Describe what your character does to open the first scene.
          </p>
        ) : null}
        {messages.map((m) => (
          <Message key={m.id} {...m} />
        ))}
        {loading ? <Loader /> : null}
        <div ref={endRef} />
      </div>
    </div>
  );
}
