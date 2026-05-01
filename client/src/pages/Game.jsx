import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import bgImage from "../assets/backgroundimage.jpg";
import InputBox from "../components/InputBox.jsx";
import StoryBox from "../components/StoryBox.jsx";
import ActionSelector from "../components/ActionSelector.jsx";
import Controls from "../components/Controls.jsx";
import OnboardingOverlay from "../components/OnboardingOverlay.jsx";
import MetaBar from "../components/MetaBar.jsx";
import ChoicesRow from "../components/ChoicesRow.jsx";
import TrialLimitModal from "../components/TrialLimitModal.jsx";
import { useGame } from "../hooks/useGame.js";
import { useGameContext } from "../context/GameContext.jsx";
import { parseNumberedChoices } from "../utils/parseChoices.js";

export default function Game() {
  const { playerProfile, setPlayerProfile, resetGame } = useGameContext();
  const {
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
    stats,
    trialsUsed,
    trialsRemaining,
    trialsExhausted,
    freeTrialLimit,
  } = useGame();

  const [inputText, setInputText] = useState("");
  const [trialModalOpen, setTrialModalOpen] = useState(false);
  const prevTrialsUsed = useRef(trialsUsed);

  useEffect(() => {
    if (
      prevTrialsUsed.current < freeTrialLimit &&
      trialsUsed >= freeTrialLimit &&
      playerProfile
    ) {
      setTrialModalOpen(true);
    }
    prevTrialsUsed.current = trialsUsed;
  }, [trialsUsed, freeTrialLimit, playerProfile]);

  const composerDisabled = loading || trialsExhausted;

  const placeholder = useMemo(() => {
    if (mode === "say") return "What does your character say?";
    if (mode === "story") return "Narrative direction or scene detail…";
    return "What do you do?";
  }, [mode]);

  const lastAssistant = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "assistant") return messages[i];
    }
    return null;
  }, [messages]);

  const choices = useMemo(() => {
    if (!lastAssistant?.content || loading) return [];
    return parseNumberedChoices(lastAssistant.content);
  }, [lastAssistant, loading]);

  const handleSubmit = async () => {
    if (trialsExhausted) {
      setTrialModalOpen(true);
      return;
    }
    await sendMessage(inputText, mode);
    setInputText("");
  };

  const handleEdit = () => {
    const draft = editLastTurn();
    if (!draft) return;
    setMode(draft.mode);
    setInputText(draft.text);
  };

  const handleBegin = async (profile) => {
    try {
      await startOpening(profile);
      setPlayerProfile(profile);
    } catch (e) {
      setPlayerProfile(null);
      if (e?.code === "TRIAL_LIMIT") setTrialModalOpen(true);
    }
  };

  const handleChoicePick = async (label) => {
    if (trialsExhausted) {
      setTrialModalOpen(true);
      return;
    }
    await sendMessage(label, "do");
  };

  const handleNewGame = useCallback(async () => {
    if (loading) return;
    resetGame();
    if (playerProfile) {
      try {
        await startOpening(playerProfile);
      } catch (e) {
        if (e?.code === "TRIAL_LIMIT") setTrialModalOpen(true);
      }
    }
  }, [loading, resetGame, playerProfile, startOpening]);

  const showOnboarding = playerProfile === null;

  return (
    <div
      className="page page--game page--game-flat"
      style={{ "--game-bg-image": `url(${bgImage})` }}
    >
      <div className="page--game__bg page--game__bg--comic" aria-hidden />
      <div className="page--game__shell">
        {!showOnboarding ? (
          <MetaBar
            playerName={playerProfile.name}
            age={playerProfile.age}
            genre={playerProfile.genre}
            turns={stats.turns}
            trialsRemaining={trialsRemaining}
            freeTrialLimit={freeTrialLimit}
            onNewGame={handleNewGame}
            disabled={loading}
          />
        ) : null}

        <main className="game-main game-main--flat">
          {!showOnboarding ? (
            <ChoicesRow
              choices={choices}
              disabled={composerDisabled}
              onPick={handleChoicePick}
            />
          ) : null}

          <StoryBox messages={messages} loading={loading} />

          {!showOnboarding ? (
            <>
              {error ? (
                <p className="banner banner--error" role="alert">
                  {error}
                </p>
              ) : null}
              {trialsExhausted ? (
                <p className="banner banner--trial-expired" role="status">
                  Free trials are over on this device.{" "}
                  <button
                    type="button"
                    className="banner__trial-cta"
                    onClick={() => setTrialModalOpen(true)}
                  >
                    Proceed to payment
                  </button>
                </p>
              ) : null}
              <div className="game-composer game-composer--flat">
                <div className="game-composer__top">
                  <div className="game-composer__modes-row">
                    <ActionSelector
                      mode={mode}
                      onModeChange={setMode}
                      disabled={composerDisabled}
                    />
                    <span
                      className="game-composer__trials-pill"
                      aria-label={`${trialsRemaining} of ${freeTrialLimit} free trials remaining`}
                    >
                      Remaining trials: {trialsRemaining}
                    </span>
                  </div>
                  <Controls
                    onUndo={undoLastTurn}
                    onRetry={retryLastTurn}
                    onEdit={handleEdit}
                    onClear={handleNewGame}
                    disabled={composerDisabled}
                  />
                </div>
                <InputBox
                  value={inputText}
                  onChange={setInputText}
                  onSubmit={handleSubmit}
                  disabled={composerDisabled}
                  placeholder={`${placeholder} (Enter to send, Shift+Enter for newline)`}
                />
              </div>
            </>
          ) : null}
        </main>
      </div>

      {showOnboarding ? (
        <OnboardingOverlay
          loading={loading}
          error={error}
          onBegin={handleBegin}
          trialsExhausted={trialsExhausted}
          onOpenPaymentModal={() => setTrialModalOpen(true)}
        />
      ) : null}

      <TrialLimitModal
        open={trialModalOpen}
        onClose={() => setTrialModalOpen(false)}
      />
    </div>
  );
}
