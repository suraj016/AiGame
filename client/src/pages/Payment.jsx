import { useState } from "react";
import { Link } from "react-router-dom";

const PLANS = [
  {
    id: "basic",
    name: "Basic",
    tagline: "Start your next chapter",
    attempts: 15,
    priceInr: 100,
    perks: ["15 AI narrator replies", "Full story memory", "All input modes"],
  },
  {
    id: "premium",
    name: "Premium",
    tagline: "Best for longer adventures",
    attempts: 30,
    priceInr: 170,
    featured: true,
    perks: [
      "30 AI narrator replies",
      "Everything in Basic",
      "Better value per attempt",
    ],
  },
];

export default function Payment() {
  const [selectedId, setSelectedId] = useState("premium");

  const selected = PLANS.find((p) => p.id === selectedId) ?? PLANS[0];

  return (
    <div className="payment-page">
      <div className="payment-page__bg" aria-hidden />
      <div className="payment-page__wrap">
        <header className="payment-page__header">
          <Link className="payment-page__back" to="/game">
            ← Back to game
          </Link>
          <p className="payment-page__eyebrow">Upgrade</p>
          <h1 className="payment-page__title">Choose your plan</h1>
          <p className="payment-page__lead">
            Pick a pack of narrator replies and keep your story going. One
            payment unlocks attempts on this device.
          </p>
        </header>

        <div className="payment-page__plans" role="radiogroup" aria-label="Pricing plans">
          {PLANS.map((plan) => {
            const isSelected = plan.id === selectedId;
            return (
              <button
                key={plan.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={`payment-plan${plan.featured ? " payment-plan--featured" : ""}${isSelected ? " payment-plan--selected" : ""}`}
                onClick={() => setSelectedId(plan.id)}
              >
                {plan.featured ? (
                  <span className="payment-plan__ribbon">Best value</span>
                ) : null}
                <div className="payment-plan__glow" aria-hidden />
                <div className="payment-plan__inner">
                  <div className="payment-plan__top">
                    <span className="payment-plan__name">{plan.name}</span>
                    <span className="payment-plan__tagline">{plan.tagline}</span>
                  </div>
                  <div className="payment-plan__price-block">
                    <span className="payment-plan__currency">₹</span>
                    <span className="payment-plan__price">{plan.priceInr}</span>
                    <span className="payment-plan__period">one-time</span>
                  </div>
                  <p className="payment-plan__attempts">
                    <strong>{plan.attempts}</strong> narrator attempts
                  </p>
                  <ul className="payment-plan__list">
                    {plan.perks.map((line) => (
                      <li key={line} className="payment-plan__list-item">
                        <span className="payment-plan__check" aria-hidden>
                          <svg viewBox="0 0 20 20" fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </span>
                        {line}
                      </li>
                    ))}
                  </ul>
                  <span className="payment-plan__select-hint">
                    {isSelected ? "Selected" : "Tap to select"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="payment-page__footer">
          <p className="payment-page__summary">
            <span className="payment-page__summary-label">Plan</span>
            <span className="payment-page__summary-value">
              {selected.name} · {selected.attempts} attempts
            </span>
            <span className="payment-page__summary-label">Total</span>
            <span className="payment-page__summary-total">
              ₹{selected.priceInr} INR
            </span>
          </p>
          <button
            type="button"
            className="payment-page__pay"
            onClick={() => {
              /* Wire your payment gateway (Razorpay, Stripe, etc.) */
            }}
          >
            Complete payment — ₹{selected.priceInr}
          </button>
          <p className="payment-page__fineprint">
            Secure checkout coming soon. This button is a placeholder until your
            provider is connected.
          </p>
        </div>
      </div>
    </div>
  );
}
