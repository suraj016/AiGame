import { createContext, useContext, useMemo, useState, useCallback } from "react";

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [messages, setMessages] = useState([]);
  const [sessionSummary, setSessionSummary] = useState("");
  const [error, setError] = useState(null);
  const [playerProfile, setPlayerProfile] = useState(null);

  const appendMessage = useCallback((msg) => {
    setMessages((prev) => [...prev, msg]);
    setError(null);
  }, []);

  const resetGame = useCallback(() => {
    setMessages([]);
    setSessionSummary("");
    setError(null);
  }, []);

  const value = useMemo(
    () => ({
      messages,
      setMessages,
      sessionSummary,
      setSessionSummary,
      error,
      setError,
      appendMessage,
      resetGame,
      playerProfile,
      setPlayerProfile,
    }),
    [
      messages,
      sessionSummary,
      error,
      appendMessage,
      resetGame,
      playerProfile,
    ]
  );

  return (
    <GameContext.Provider value={value}>{children}</GameContext.Provider>
  );
}

export function useGameContext() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error("useGameContext must be used within GameProvider");
  }
  return ctx;
}
