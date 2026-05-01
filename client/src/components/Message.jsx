import { formatTimestamp } from "../utils/formatMessage.js";
import { stripNumberedChoices } from "../utils/parseChoices.js";

export default function Message({ role, content, createdAt }) {
  const isUser = role === "user";
  const body = isUser
    ? content
    : stripNumberedChoices(content || "");

  return (
    <article
      className={`message message--${isUser ? "user" : "assistant"}`}
      aria-label={isUser ? "Your message" : "Narrator message"}
    >
      <span className="message__avatar" aria-hidden>
        {isUser ? "Y" : "N"}
      </span>
      <div className="message__bubble">
        <header className="message__meta">
          <span className="message__role">{isUser ? "You" : "Narrator"}</span>
          {createdAt ? (
            <time className="message__time" dateTime={createdAt}>
              {formatTimestamp(createdAt)}
            </time>
          ) : null}
        </header>
        <div
          className={
            isUser ? "message__body" : "message__body message__body--narrator"
          }
        >
          {body}
        </div>
      </div>
    </article>
  );
}
