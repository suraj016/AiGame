import { useCallback, useEffect, useState } from "react";
import Lottie from "lottie-react";
import rocketAnimation from "../assets/rocket.json";

const GENRES = [
  { id: "Fantasy", label: "Fantasy" },
  { id: "Sci-Fi", label: "Sci-Fi" },
  { id: "Horror", label: "Horror" },
  { id: "Mystery", label: "Mystery" },
  { id: "Romance", label: "Romance" },
  { id: "Survival", label: "Survival" },
];

/** Shown between forward steps (~1s); uses `src/assets/rocket.json`. */
const TRANSITION_MS = 900;

export default function OnboardingOverlay({
  loading,
  error,
  onBegin,
  trialsExhausted,
  onOpenPaymentModal,
}) {
  if (trialsExhausted) {
    return (
      <div
        className="onboarding-overlay"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-trial-title"
      >
        <div className="onboarding-overlay__panel">
          <h2 id="onboarding-trial-title" className="onboarding-overlay__title">
            Free trials are over
          </h2>
          <p className="onboarding-overlay__hint">
            Your free trials are over. Please complete your payment to continue
            using the service.
          </p>
          <button
            type="button"
            className="onboarding-overlay__btn onboarding-overlay__btn--primary"
            onClick={onOpenPaymentModal}
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    );
  }

  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [genre, setGenre] = useState(null);
  const [storyIdea, setStoryIdea] = useState("");

  const [transition, setTransition] = useState(null);
  /** `null` | `{ to: number }` | `{ begin: true }` */
  const [lottieKey, setLottieKey] = useState(0);
  const [launching, setLaunching] = useState(false);

  const ageNum = Number(age);
  const ageOk = Number.isInteger(ageNum) && ageNum >= 5 && ageNum <= 99;
  const storyOk = storyIdea.trim().length > 0;

  const beginAdventure = useCallback(async () => {
    if (!genre || !storyOk || loading) return;
    await onBegin({
      name: name.trim(),
      age: ageNum,
      genre,
      storyIdea: storyIdea.trim(),
    });
  }, [genre, storyOk, loading, name, ageNum, storyIdea, onBegin]);

  const queueTransition = useCallback((next) => {
    setLottieKey((k) => k + 1);
    setTransition(next);
  }, []);

  useEffect(() => {
    if (!transition) return undefined;
    const id = window.setTimeout(() => {
      if (transition.begin) {
        setLaunching(true);
        void beginAdventure();
      } else if (typeof transition.to === "number") {
        setStep(transition.to);
      }
      setTransition(null);
    }, TRANSITION_MS);
    return () => window.clearTimeout(id);
  }, [transition, beginAdventure]);

  useEffect(() => {
    if (error && launching) {
      setLaunching(false);
    }
  }, [error, launching]);

  const goNextFromName = useCallback(() => {
    if (!name.trim() || transition || launching) return;
    queueTransition({ to: 2 });
  }, [name, transition, launching, queueTransition]);

  const goNextFromAge = useCallback(() => {
    if (!ageOk || transition || launching) return;
    queueTransition({ to: 3 });
  }, [ageOk, transition, launching, queueTransition]);

  const goNextFromGenre = useCallback(() => {
    if (!genre || transition || launching) return;
    queueTransition({ to: 4 });
  }, [genre, transition, launching, queueTransition]);

  const requestBegin = useCallback(() => {
    if (!genre || !storyOk || loading || transition || launching) return;
    queueTransition({ begin: true });
  }, [genre, storyOk, loading, transition, launching, queueTransition]);

  const formLocked = Boolean(transition) || launching || loading;
  const showForm = !transition && !launching;

  return (
    <div
      className="onboarding-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      aria-busy={Boolean(transition) || launching || loading}
    >
      <div className="onboarding-overlay__panel">
        <h2 id="onboarding-title" className="onboarding-overlay__title">
          Start your adventure
        </h2>

        {error ? (
          <p className="onboarding-overlay__error" role="alert">
            {error}
          </p>
        ) : null}

        {transition ? (
          <div className="onboarding-overlay__transition" aria-hidden>
            <Lottie
              key={lottieKey}
              animationData={rocketAnimation}
              loop
              className="onboarding-overlay__lottie"
            />
          </div>
        ) : null}

        {launching && !transition ? (
          <div className="onboarding-overlay__launching">
            <p className="onboarding-overlay__launching-text">Starting your adventure…</p>
          </div>
        ) : null}

        {showForm && step === 1 ? (
          <div className="onboarding-overlay__step">
            <label className="onboarding-overlay__label" htmlFor="ob-name">
              What is your name?
            </label>
            <input
              id="ob-name"
              className="onboarding-overlay__input"
              type="text"
              autoComplete="nickname"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={formLocked}
              placeholder="Player name"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  goNextFromName();
                }
              }}
            />
            <button
              type="button"
              className="onboarding-overlay__btn onboarding-overlay__btn--primary"
              disabled={!name.trim() || formLocked}
              onClick={goNextFromName}
            >
              Next
            </button>
          </div>
        ) : null}

        {showForm && step === 2 ? (
          <div className="onboarding-overlay__step">
            <label className="onboarding-overlay__label" htmlFor="ob-age">
              How old are you?
            </label>
            <input
              id="ob-age"
              className="onboarding-overlay__input"
              type="number"
              min={5}
              max={99}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              disabled={formLocked}
              placeholder="5–99"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  goNextFromAge();
                }
              }}
            />
            <div className="onboarding-overlay__row">
              <button
                type="button"
                className="onboarding-overlay__btn"
                disabled={formLocked}
                onClick={() => setStep(1)}
              >
                Back
              </button>
              <button
                type="button"
                className="onboarding-overlay__btn onboarding-overlay__btn--primary"
                disabled={!ageOk || formLocked}
                onClick={goNextFromAge}
              >
                Next
              </button>
            </div>
          </div>
        ) : null}

        {showForm && step === 3 ? (
          <div className="onboarding-overlay__step">
            <p className="onboarding-overlay__label">Pick a genre</p>
            <div className="onboarding-overlay__genres">
              {GENRES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className={`onboarding-genre-card${genre === g.id ? " is-selected" : ""}`}
                  onClick={() => setGenre(g.id)}
                  disabled={formLocked}
                >
                  {g.label}
                </button>
              ))}
            </div>
            <div className="onboarding-overlay__row">
              <button
                type="button"
                className="onboarding-overlay__btn"
                disabled={formLocked}
                onClick={() => setStep(2)}
              >
                Back
              </button>
              <button
                type="button"
                className="onboarding-overlay__btn onboarding-overlay__btn--primary"
                disabled={!genre || formLocked}
                onClick={goNextFromGenre}
              >
                Next
              </button>
            </div>
          </div>
        ) : null}

        {showForm && step === 4 ? (
          <div className="onboarding-overlay__step">
            <label className="onboarding-overlay__label" htmlFor="ob-story">
              What kind of story do you want? ({genre})
            </label>
            <p className="onboarding-overlay__hint">
              A short description is enough — the narrator will build the opening from it.
            </p>
            <textarea
              id="ob-story"
              className="onboarding-overlay__textarea"
              value={storyIdea}
              onChange={(e) => setStoryIdea(e.target.value)}
              disabled={formLocked}
              placeholder="e.g. A reluctant detective in a rainy port city, investigating a missing ship…"
              rows={4}
            />
            <div className="onboarding-overlay__row">
              <button
                type="button"
                className="onboarding-overlay__btn"
                disabled={formLocked}
                onClick={() => setStep(3)}
              >
                Back
              </button>
              <button
                type="button"
                className="onboarding-overlay__btn onboarding-overlay__btn--primary"
                disabled={!storyOk || formLocked}
                onClick={requestBegin}
              >
                {loading ? "Starting…" : "Begin Adventure"}
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
