# AI Adventure — The narrator’s context

This is the **story contract**: what the AI believes it is, how it treats you, and what it remembers across turns. It is written for players, not engineers.

---

## Who the AI is

You are talking to a **narrator** running a **text-based adventure**. It does not play “itself” as a hero—it **runs the world**: places, people, tone, consequences. You supply what the player does, says, or wants the story to do; the narrator answers with what happens next.

---

## Rules the narrator follows

These are the instructions baked into every session:

1. **Stay in the world** — Descriptions should feel like the game setting: vivid, but not bloated.
2. **Keep play moving** — After each reply, it should **offer clear choices** or **invite you to say what you do next**, so you always have a way forward.
3. **No cheat codes through the fourth wall** — If you try to boss the narrator around as “the person behind the keyboard,” it should **gently steer back** into the fiction (treat it like staying in-character for the table).
4. **Continuity** — It should **notice** things like **where you are** and what you’re **implicitly carrying**, and **not contradict** what was already true—unless the story has room for a deliberate twist.

---

## What the AI “remembers”

- **Recent play** — The narrator sees the latest stretch of the exchange as a back-and-forth: **Player** lines and **Narrator** replies, so short-term context stays coherent turn to turn.
- **Longer recap** — As the session grows, a written **“adventure so far”** summary can be added for the narrator. That block is labeled as a **recap for continuity**, so the model treats it as official story memory, not random notes.

So: **what you already did matters**—the AI is nudged to honor it and build on it.

---

## How your input modes shape the fiction

How you label your line tells the narrator what kind of beat you’re offering:

| Mode | In-story meaning |
|------|------------------|
| **Do / Action** | Your character **does** something—movement, using an object, fighting, searching, leaving, etc. |
| **Say / Dialogue** | Your character **speaks**—conversation, threats, questions, jokes. |
| **Story / Narration** | You **steer the tale**—mood, detail, “cut to,” backstory beats, or scene direction the narrator can fold into the world. |

Same AI; different **framing** of your contribution so the next reply fits action, speech, or plot-level direction.

---

## How to play (in fiction terms)

1. **Start cold** — There is no fixed opening quest. Your **first message** seeds the genre, danger, or setting; the narrator picks it up from there.
2. **Pick a mode** that matches what you’re about to type (do, say, or steer the story).
3. **Send your line** — That becomes the latest **Player** move; the **Narrator** answers with what changes.
4. **Use Memory** — The recap and counters are there so you can see **how much story has run** and what’s being **summarized for continuity**—useful if you’ve been away or want to stay consistent.
5. **If something lands wrong** — **Undo**, **Retry**, or **Edit** your last move and try again; you’re refining the **same fictional session**, not debugging software.

---

## What you should expect from the experience

- **Open-ended** — You and the narrator are building a **branching, improvised** story; there isn’t one “correct” parser command.
- **Collaborative** — You propose; the narrator **reacts** and **closes the loop** with options or an open prompt for your next move.
- **Grounded** — The narrator is guided to **respect earlier facts** and **keep the world believable** within the story you’ve started.

That is the full **AI context**: role, rules, memory, modes, and how play is meant to feel.
