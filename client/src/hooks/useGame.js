import { useCallback, useMemo, useState } from "react";
import { sendGameMessage } from "../api/gameApi.js";
import { useGameContext } from "../context/GameContext.jsx";
import { useTrialLimit } from "./useTrialLimit.js";
import { trimForSummary } from "../utils/formatMessage.js";

const MODE_FORMATTERS = {
  do: (text) => `[Do] ${text}`,
  say: (text) => `[Say] ${text}`,
  story: (text) => `[Story] ${text}`,
};

export function buildOpeningPrompt(name, age, genre, storyIdea) {
  const idea = (storyIdea || "").trim();
  const ideaBlock = idea
    ? ` The player wants this story direction: ${idea}`
    : "";
  return `You are the narrator for a ${genre} adventure. Player is ${name}, age ${age}.${ideaBlock} Begin with a vivid immersive opening scene that honors the genre and the player's direction when provided, under 180 words. End with exactly 3 numbered choices.`;
}

function buildSummary(messages) {
  const lines = [];
  for (let i = 0; i < messages.length; i += 1) {
    const curr = messages[i];
    if (curr.role !== "user" || curr.visibleInChat === false) continue;
    const next = messages[i + 1];
    if (!next || next.role !== "assistant") continue;
    lines.push(
      `${curr.rawInput || curr.content} -> ${trimForSummary(next.content, 200)}`
    );
  }
  return trimForSummary(lines.join("\n"), 2000);
}

export function useGame() {
  const {
    messages,
    setMessages,
    sessionSummary,
    setSessionSummary,
    error,
    setError,
    resetGame,
  } = useGameContext();

  const trial = useTrialLimit();
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("do");

  const requestReply = useCallback(
    async ({ appendUser, selectedMode, baseMessages }) => {
      if (loading) return;
      if (trial.trialsExhausted) return;

      let localMessages;
      let apiMessage;
      let historyForApi;

      if (appendUser) {
        const text = baseMessages[baseMessages.length - 1];
        if (typeof text !== "string") return;
        const trimmed = text.trim();
        if (!trimmed) return;

        const formatter = MODE_FORMATTERS[selectedMode] || MODE_FORMATTERS.do;
        const prev = baseMessages.slice(0, -1);
        const userMessage = {
          id: crypto.randomUUID(),
          role: "user",
          mode: selectedMode,
          rawInput: trimmed,
          content: formatter(trimmed),
          createdAt: new Date().toISOString(),
        };
        localMessages = [...prev, userMessage];
        setMessages(localMessages);
        historyForApi = prev.map((m) => ({
          role: m.role,
          content: m.content,
          mode: m.mode,
        }));
        apiMessage = userMessage.content;
      } else {
        localMessages = baseMessages;
        const lastUser = localMessages[localMessages.length - 1];
        if (!lastUser || lastUser.role !== "user") return;
        historyForApi = localMessages.slice(0, -1).map((m) => ({
          role: m.role,
          content: m.content,
          mode: m.mode,
        }));
        apiMessage = lastUser.content;
      }

      setLoading(true);
      setError(null);

      try {
        const { reply } = await sendGameMessage({
          message: apiMessage,
          history: historyForApi,
          sessionSummary,
          mode: selectedMode,
        });

        const assistantMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
          createdAt: new Date().toISOString(),
        };

        const nextMessages = [...localMessages, assistantMessage];
        setMessages(nextMessages);
        setSessionSummary(buildSummary(nextMessages));
        trial.recordSuccessfulReply();
      } catch (e) {
        setError(e.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    },
    [
      loading,
      sessionSummary,
      setMessages,
      setSessionSummary,
      setError,
      trial.trialsExhausted,
      trial.recordSuccessfulReply,
    ]
  );

  const startOpening = useCallback(
    async ({ name, age, genre, storyIdea }) => {
      const openingText = buildOpeningPrompt(name, age, genre, storyIdea);
      if (loading) {
        throw new Error("Please wait.");
      }
      if (trial.trialsExhausted) {
        const err = new Error("Free trials are over.");
        err.code = "TRIAL_LIMIT";
        throw err;
      }

      const hiddenUser = {
        id: crypto.randomUUID(),
        role: "user",
        mode: "opening",
        rawInput: openingText,
        content: openingText,
        visibleInChat: false,
        createdAt: new Date().toISOString(),
      };

      const baseMessages = [hiddenUser];
      setMessages(baseMessages);

      setLoading(true);
      setError(null);

      try {
        const { reply } = await sendGameMessage({
          message: openingText,
          history: [],
          sessionSummary: "",
          mode: "do",
        });

        const assistantMessage = {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
          createdAt: new Date().toISOString(),
        };

        const nextMessages = [...baseMessages, assistantMessage];
        setMessages(nextMessages);
        setSessionSummary(buildSummary(nextMessages));
        trial.recordSuccessfulReply();
      } catch (e) {
        setError(e.message || "Something went wrong");
        setMessages([]);
        setSessionSummary("");
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [
      loading,
      trial.trialsExhausted,
      trial.recordSuccessfulReply,
      setMessages,
      setSessionSummary,
      setError,
    ]
  );

  const sendMessage = useCallback(
    async (text, selectedMode = mode) => {
      await requestReply({
        appendUser: true,
        selectedMode,
        baseMessages: [...messages, text],
      });
    },
    [mode, requestReply, messages]
  );

  const undoLastTurn = useCallback(() => {
    if (loading || messages.length === 0) return;
    const next = [...messages];
    const hadAssistant = next[next.length - 1]?.role === "assistant";
    if (hadAssistant) next.pop();
    if (next[next.length - 1]?.role === "user") next.pop();
    if (hadAssistant) trial.undoSuccessfulReply();
    if (next.length === 1 && next[0]?.visibleInChat === false) {
      setMessages([]);
      setSessionSummary("");
      setError(null);
      return;
    }
    setMessages(next);
    setSessionSummary(buildSummary(next));
    setError(null);
  }, [
    loading,
    messages,
    setMessages,
    setSessionSummary,
    setError,
    trial.undoSuccessfulReply,
  ]);

  const clearStory = useCallback(() => {
    if (loading) return;
    resetGame();
  }, [loading, resetGame]);

  const retryLastTurn = useCallback(async () => {
    if (loading || messages.length === 0) return;
    if (trial.trialsExhausted) {
      setError("Free trials are over.");
      return;
    }
    const next = [...messages];
    if (next[next.length - 1]?.role === "assistant") next.pop();
    const lastUser = next[next.length - 1];
    if (!lastUser || lastUser.role !== "user") return;
    setMessages(next);
    setSessionSummary(buildSummary(next));
    await requestReply({
      appendUser: false,
      selectedMode: lastUser.mode || "do",
      baseMessages: next,
    });
  }, [
    loading,
    messages,
    requestReply,
    setMessages,
    setSessionSummary,
    setError,
    trial.trialsExhausted,
  ]);

  const editLastTurn = useCallback(() => {
    if (loading || messages.length === 0) return null;
    const next = [...messages];
    const hadAssistant = next[next.length - 1]?.role === "assistant";
    if (hadAssistant) next.pop();
    const lastUser = next[next.length - 1];
    if (!lastUser || lastUser.role !== "user" || lastUser.visibleInChat === false)
      return null;
    next.pop();
    if (hadAssistant) trial.undoSuccessfulReply();
    setMessages(next);
    setSessionSummary(buildSummary(next));
    setError(null);
    return {
      text: lastUser.rawInput || lastUser.content,
      mode: lastUser.mode || "do",
    };
  }, [
    loading,
    messages,
    setMessages,
    setSessionSummary,
    setError,
    trial.undoSuccessfulReply,
  ]);

  const stats = useMemo(() => {
    const turns = messages.filter(
      (m) => m.role === "user" && m.visibleInChat !== false
    ).length;
    const words = messages
      .filter((m) => m.role === "assistant")
      .reduce(
        (count, m) =>
          count +
          (m.content?.trim().split(/\s+/).filter(Boolean).length || 0),
        0
      );
    return { turns, words };
  }, [messages]);

  return {
    messages,
    loading,
    error,
    mode,
    setMode,
    sendMessage,
    startOpening,
    undoLastTurn,
    retryLastTurn,
    editLastTurn,
    clearStory,
    resetGame,
    sessionSummary,
    stats,
    trialsUsed: trial.trialsUsed,
    trialsRemaining: trial.trialsRemaining,
    trialsExhausted: trial.trialsExhausted,
    freeTrialLimit: trial.freeTrialLimit,
  };
}
