import { memo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import videoStory from "../assets/animation1.mp4";
import videoBranches from "../assets/animation2.mp4";
import videoAtmosphere from "../assets/animation3.mp4";

const FEATURE_ITEMS = [
  {
    title: "Natural Language Input",
    desc: "Type anything — the AI understands context, tone, and intent, not just commands.",
    icon: <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />,
  },
  {
    title: "Persistent Story Memory",
    desc: "Your choices carry weight. The world remembers what you've done and who you've met.",
    icon: <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />,
  },
  {
    title: "Endless World Building",
    desc: "Every playthrough is unique. New paths, characters, and plot twists generated on the fly.",
    icon: (
      <path d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
    ),
  },
  {
    title: "Play Anywhere, Anytime",
    desc: "Runs entirely in your browser. No downloads, no accounts — just open and play instantly.",
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4l3 3" />
      </>
    ),
  },
  {
    title: "Atmospheric Narration",
    desc: "Rich descriptions set the mood — from dark dungeons to sunlit markets, every scene feels alive.",
    icon: (
      <path d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2z" />
    ),
  },
  {
    title: "Instant Reactions",
    desc: "No loading screens breaking immersion. Responses feel fast, fluid, and conversational.",
    icon: <path d="M13 10V3L4 14h7v7l9-11h-7z" />,
  },
];

const HOW_STEPS = [
  {
    step: "01",
    title: "Choose your world",
    desc: "Pick a genre — fantasy, sci-fi, horror, mystery — or let the AI surprise you with something entirely new.",
  },
  {
    step: "02",
    title: "Type your action",
    desc: "Write what your character does, says, or thinks. The AI narrates what happens next in rich, reactive prose.",
  },
  {
    step: "03",
    title: "Shape the story",
    desc: "Every decision branches the world. Go back, try again, or lean into the chaos — the story is yours.",
  },
];

const GENRES = [
  { label: "Fantasy", emoji: "🧙", mod: "fantasy" },
  { label: "Sci-Fi", emoji: "🚀", mod: "scifi" },
  { label: "Horror", emoji: "👻", mod: "horror" },
  { label: "Mystery", emoji: "🔍", mod: "mystery" },
  { label: "Romance", emoji: "🌹", mod: "romance" },
  { label: "Western", emoji: "🤠", mod: "western" },
];

const STATS = [
  { value: "∞", label: "Unique stories" },
  { value: "0", label: "Downloads needed" },
  { value: "6+", label: "Genres to explore" },
  { value: "24/7", label: "Always available" },
];

const TESTIMONIALS = [
  {
    quote:
      "I spent three hours in a haunted lighthouse and forgot it wasn't real. Genuinely unsettling in the best way.",
    name: "Mara T.",
    role: "Horror fan",
  },
  {
    quote:
      "The AI remembered a lie my character told in chapter one and used it against me later. I was floored.",
    name: "Desmond K.",
    role: "RPG enthusiast",
  },
  {
    quote: "Finally a text adventure that doesn't make me feel like I'm fighting the parser. Just... play.",
    name: "Priya S.",
    role: "Casual gamer",
  },
];

const ATMOSPHERE_TAGS = [
  "⚔️ Combat",
  "🗺️ Exploration",
  "💬 Dialogue",
  "🔮 Magic",
  "🕵️ Mystery",
  "❤️ Romance",
  "👹 Horror",
  "🚀 Sci-Fi",
];

const iconSvgProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

function BtnArrowIcon() {
  return (
    <svg className="btn__arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" />
    </svg>
  );
}

function GameCtaLink({ children }) {
  return (
    <Link className="btn btn--primary" to="/game">
      {children}
      <BtnArrowIcon />
    </Link>
  );
}

const ShowcaseVideo = memo(function ShowcaseVideo({ src, title, wide, preload = "metadata" }) {
  return (
    <div className={wide ? "home-video-wrap home-video-wrap--wide" : "home-video-wrap"}>
      <video
        className="home-video"
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload={preload}
        aria-label={title}
      />
    </div>
  );
});

export default function Home() {
  const { user, logout } = useAuth();

  return (
    <div className="page page--home">
      <header className="home-topbar">
        <Link className="home-topbar__brand" to="/home">
          AI Adventure
        </Link>
        <nav className="home-topbar__nav" aria-label="Main">
          <Link className="home-topbar__play" to="/game">
            Play
            <BtnArrowIcon />
          </Link>
          <div className="home-topbar__user">
            <span className="home-topbar__name" title={user?.email}>
              {user?.displayName || user?.email}
            </span>
            <button type="button" className="home-topbar__logout" onClick={() => logout()}>
              Log out
            </button>
          </div>
        </nav>
      </header>

      <section className="home-section" aria-labelledby="home-video-story-heading">
        <div className="home-section__intro">
          <h2 id="home-video-story-heading" className="home-section__title">
            Watch your story unfold
          </h2>
          <p className="home-section__lede">Every word you type becomes part of a living world.</p>
        </div>
        <ShowcaseVideo src={videoStory} title="Story unfolding demo" preload="auto" />
      </section>

      <section className="home-features" aria-labelledby="home-features-heading">
        <div className="home-features__intro">
          <h2 id="home-features-heading" className="home-features__title">
            Everything you need to get lost in a story
          </h2>
          <p className="home-features__lede">
            Built for immersion — powered by AI, shaped by your choices.
          </p>
        </div>

        <ul className="home-features__grid">
          {FEATURE_ITEMS.map(({ title, desc, icon }) => (
            <li key={title} className="home-features__card">
              <span className="home-features__icon-wrap" aria-hidden>
                <svg {...iconSvgProps}>{icon}</svg>
              </span>
              <h3 className="home-features__card-title">{title}</h3>
              <p className="home-features__card-desc">{desc}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="home-video-branches-heading">
        <div className="home-section__intro">
          <h2 id="home-video-branches-heading" className="home-section__title">
            Every choice branches the world
          </h2>
          <p className="home-section__lede">No two adventures ever play out the same way.</p>
        </div>
        <ShowcaseVideo src={videoBranches} title="Branching paths demo" wide />
      </section>

      <section className="home-section" aria-labelledby="home-how-heading">
        <div className="home-section__intro">
          <h2 id="home-how-heading" className="home-section__title home-section__title--lg">
            How it works
          </h2>
          <p className="home-section__lede">Three steps to your next great adventure.</p>
        </div>
        <div className="home-how__grid">
          {HOW_STEPS.map(({ step, title, desc }) => (
            <div key={step} className="home-step">
              <span className="home-step__num">{step}</span>
              <h3 className="home-step__title">{title}</h3>
              <p className="home-step__desc">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-video-atmosphere-heading">
        <div className="home-section__intro">
          <h2 id="home-video-atmosphere-heading" className="home-section__title">
            A world that breathes
          </h2>
          <p className="home-section__lede">Dynamic atmosphere reacts to your story in real time.</p>
        </div>
        <ShowcaseVideo src={videoAtmosphere} title="Atmosphere and mood demo" />
        <ul className="home-tags">
          {ATMOSPHERE_TAGS.map((tag) => (
            <li key={tag} className="home-tag">
              {tag}
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" aria-labelledby="home-genres-heading">
        <div className="home-section__intro">
          <h2 id="home-genres-heading" className="home-section__title home-section__title--lg">
            Pick your genre
          </h2>
          <p className="home-section__lede">Every world plays differently. Find your story.</p>
        </div>
        <div className="home-genres__grid">
          {GENRES.map(({ label, emoji, mod }) => (
            <div key={label} className={`home-genre-card home-genre-card--${mod}`}>
              <span className="home-genre-card__emoji">{emoji}</span>
              <span className="home-genre-card__label">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section" aria-label="At a glance">
        <div className="home-stats">
          {STATS.map(({ value, label }) => (
            <div key={label}>
              <span className="home-stat__value">{value}</span>
              <p className="home-stat__label">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-testimonials-heading">
        <div className="home-section__intro">
          <h2 id="home-testimonials-heading" className="home-section__title home-section__title--lg">
            What adventurers say
          </h2>
          <p className="home-section__lede">Real players, real stories.</p>
        </div>
        <div className="home-testimonials">
          {TESTIMONIALS.map(({ quote, name, role }) => (
            <blockquote key={name} className="home-quote">
              <p className="home-quote__text">&ldquo;{quote}&rdquo;</p>
              <footer className="home-quote__footer">
                <span className="home-quote__avatar" aria-hidden>
                  {name[0]}
                </span>
                <div>
                  <p className="home-quote__name">{name}</p>
                  <p className="home-quote__role">{role}</p>
                </div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <div className="home-final">
        <h2 className="home-final__title">Your story starts with one line.</h2>
        <p className="home-final__lede">
          No tutorial. No setup. Just type what you do — and see what the world does back.
        </p>
        <GameCtaLink>Begin your adventure</GameCtaLink>
        <p className="home-final__footnote">Free to play · No account needed · Works in any browser</p>
      </div>
    </div>
  );
}
