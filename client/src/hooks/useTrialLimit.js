import { useCallback, useState } from "react";
import {
  FREE_TRIAL_LIMIT,
  getTrialsUsed,
  incrementTrialsUsed,
  decrementTrialsUsed,
} from "../utils/trialStorage.js";

export function useTrialLimit() {
  const [trialsUsed, setTrialsUsedState] = useState(getTrialsUsed);

  const sync = useCallback(() => {
    setTrialsUsedState(getTrialsUsed());
  }, []);

  const recordSuccessfulReply = useCallback(() => {
    incrementTrialsUsed();
    sync();
  }, [sync]);

  const undoSuccessfulReply = useCallback(() => {
    decrementTrialsUsed();
    sync();
  }, [sync]);

  const trialsRemaining = Math.max(0, FREE_TRIAL_LIMIT - trialsUsed);
  const trialsExhausted = trialsUsed >= FREE_TRIAL_LIMIT;

  return {
    trialsUsed,
    trialsRemaining,
    trialsExhausted,
    recordSuccessfulReply,
    undoSuccessfulReply,
    sync,
    freeTrialLimit: FREE_TRIAL_LIMIT,
  };
}
