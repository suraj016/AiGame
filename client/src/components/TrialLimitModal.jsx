import { getPaymentRedirectUrl } from "../utils/trialStorage.js";

export default function TrialLimitModal({ open, onClose }) {
  if (!open) return null;

  const goPayment = () => {
    window.location.assign(getPaymentRedirectUrl());
  };

  return (
    <div
      className="trial-modal__backdrop"
      role="presentation"
      onClick={onClose}
    >
      <div
        className="trial-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="trial-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="trial-modal-title" className="trial-modal__title">
          Free trials are over
        </h2>
        <p className="trial-modal__body">
          Your free trials are over. Please complete your payment to continue
          using the service.
        </p>
        <div className="trial-modal__actions">
          <button
            type="button"
            className="trial-modal__btn trial-modal__btn--ghost"
            onClick={onClose}
          >
            Close
          </button>
          <button
            type="button"
            className="trial-modal__btn trial-modal__btn--primary"
            onClick={goPayment}
          >
            Proceed to Payment
          </button>
        </div>
      </div>
    </div>
  );
}
