import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiRequest } from "../services/api";

const promptSets = [
  [
    { emoji: "🌿", text: "What stood out today?" },
    { emoji: "💭", text: "How have you been feeling lately?" },
    { emoji: "🌧️", text: "Was there anything difficult today?" },
    { emoji: "✨", text: "What made today a little better?" },
  ],
  [
    { emoji: "🌱", text: "What gave you energy today?" },
    { emoji: "🕊️", text: "What can you gently let go of?" },
    { emoji: "☀️", text: "A small moment you appreciate" },
    { emoji: "🍵", text: "What does your body need right now?" },
  ],
];

const moodOptions = [
  { label: "Calm", value: 5 },
  { label: "Content", value: 4 },
  { label: "Reflective", value: 3 },
  { label: "Anxious", value: 2 },
  { label: "Heavy", value: 1 },
];

const stressOptions = [
  { label: "Low", value: 1 },
  { label: "Mild", value: 2 },
  { label: "Moderate", value: 3 },
  { label: "High", value: 4 },
  { label: "Very high", value: 5 },
];

const energyOptions = [
  { label: "Drained", value: 1 },
  { label: "Low", value: 2 },
  { label: "Steady", value: 3 },
  { label: "Energized", value: 4 },
  { label: "Vibrant", value: 5 },
];

function formatToday() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function SelectionGroup({
  label,
  options,
  selected,
  setSelected,
  accent = "primary",
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-label-md text-on-surface-variant">
        {label}
      </label>

      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = selected === option.value;

          const activeClass =
            accent === "secondary"
              ? "bg-secondary-fixed text-on-secondary-fixed border-secondary"
              : "bg-primary-fixed text-on-primary-fixed border-primary";

          return (
            <button
              key={option.label}
              type="button"
              onClick={() =>
                setSelected(active ? null : option.value)
              }
              className={`px-3 py-1 rounded-full text-label-md border transition-colors ${
                active
                  ? `${activeClass} font-semibold`
                  : "border-transparent bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Journal() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [mood, setMood] = useState(null);
  const [stress, setStress] = useState(null);
  const [energy, setEnergy] = useState(null);

  const [promptSetIndex, setPromptSetIndex] = useState(0);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [savedJournal, setSavedJournal] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const wordCount = useMemo(() => {
    const cleaned = content.trim();

    if (!cleaned) {
      return 0;
    }

    return cleaned.split(/\s+/).length;
  }, [content]);

  const readingTime = Math.max(
    1,
    Math.ceil(wordCount / 200)
  );

  const addPrompt = (prompt) => {
    setContent((currentContent) => {
      if (!currentContent.trim()) {
        return `${prompt}\n\n`;
      }

      return `${currentContent}\n\n${prompt}\n`;
    });
  };

  const shufflePrompts = () => {
    setPromptSetIndex(
      (currentIndex) =>
        (currentIndex + 1) % promptSets.length
    );
  };

  const handleSave = async () => {
    setMessage("");

    if (!content.trim()) {
      setMessage(
        "Write a few thoughts before saving your journal."
      );
      return;
    }

    try {
      setSaving(true);

      const checkIn = {};

      if (mood !== null) {
        checkIn.mood = mood;
      }

      if (stress !== null) {
        checkIn.stress = stress;
      }

      if (energy !== null) {
        checkIn.energy = energy;
      }

      const body = {
        title: title.trim(),
        content: content.trim(),
      };

      if (Object.keys(checkIn).length > 0) {
        body.checkIn = checkIn;
      }

      const data = await apiRequest("/journals", {
        method: "POST",
        body: JSON.stringify(body),
      });

      setSavedJournal(
        data.journal || data
      );

      setShowModal(true);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md px-6 py-4">
        <div className="max-w-container-max mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-2 group transition-opacity hover:opacity-80"
            >
              <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary flex items-center justify-center shadow-sm">
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={{
                    fontVariationSettings: "'FILL' 1",
                  }}
                >
                  spa
                </span>
              </div>

              <span className="text-title-md font-bold tracking-tight text-primary">
                MINDLY
              </span>
            </button>

            <span className="h-4 w-px bg-outline-variant" />

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors text-label-lg"
            >
              <span className="material-symbols-outlined text-[18px]">
                arrow_back
              </span>

              <span>Back to Home</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Notifications"
              className="hover:bg-surface-container text-on-surface-variant rounded-full p-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[20px]">
                notifications
              </span>
            </button>

            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-primary-fixed border border-outline-variant flex items-center justify-center text-primary font-bold text-label-md">
                M
              </div>

              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-primary-container border-2 border-surface rounded-full breathing-dot" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[46rem] mx-auto px-4 sm:px-6 py-8 md:py-12 flex flex-col gap-8">
        {/* Page Header */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[16px] text-primary">
              calendar_today
            </span>

            <p className="text-label-md text-on-surface-variant tracking-wider uppercase">
              {formatToday()}
            </p>
          </div>

          <h1 className="text-headline-lg text-primary tracking-tight">
            What's on your mind?
          </h1>

          <p className="text-body-md text-on-surface-variant">
            Take a moment to write freely. There's no right
            or wrong way to do it.
          </p>
        </section>

        {/* Starting Prompts */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <span className="text-label-md text-on-surface-variant font-medium flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-tertiary">
                lightbulb
              </span>

              Need a starting point?
            </span>

            <button
              type="button"
              onClick={shufflePrompts}
              className="text-label-md text-primary hover:underline"
            >
              Shuffle prompts
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {promptSets[promptSetIndex].map((prompt) => (
              <button
                key={prompt.text}
                type="button"
                onClick={() => addPrompt(prompt.text)}
                className="px-3.5 py-1.5 rounded-full bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-primary transition-all text-body-sm flex items-center gap-1.5 border border-outline-variant/40 active:scale-[0.98]"
              >
                <span>{prompt.emoji}</span>
                <span>{prompt.text}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Editor */}
        <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/50 p-6 md:p-8 flex flex-col shadow-[0_4px_24px_-4px_rgba(37,83,69,0.05)]">
          <div className="mb-4 pb-3 border-b border-surface-container">
            <input
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              className="w-full bg-transparent border-0 p-0 text-headline-sm text-on-surface placeholder:text-outline/70 focus:ring-0 focus:outline-none"
              placeholder="Give this entry a title (optional)"
            />
          </div>

          <div className="flex-1 min-h-[220px]">
            <textarea
              value={content}
              onChange={(event) =>
                setContent(event.target.value)
              }
              className="w-full min-h-[220px] bg-transparent border-0 p-0 text-body-lg leading-relaxed text-on-surface placeholder:text-outline/70 resize-none focus:ring-0 focus:outline-none"
              placeholder="Start writing... Let your thoughts flow naturally."
              rows="8"
            />
          </div>

          <div className="pt-4 mt-2 border-t border-surface-container flex items-center justify-end text-label-md text-on-surface-variant">
            <div className="flex items-center gap-2">
              <span>
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>

              <span>·</span>

              <span>
                {readingTime} min read
              </span>
            </div>
          </div>
        </section>

        {/* Check-in */}
        <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span
                className="material-symbols-outlined text-[18px] text-tertiary"
                style={{
                  fontVariationSettings: "'FILL' 1",
                }}
              >
                tune
              </span>

              <h2 className="text-title-md text-on-surface">
                A quick check-in
              </h2>
            </div>

            <p className="text-body-sm text-on-surface-variant">
              Optional — add a little context to your entry.
            </p>
          </div>

          <div className="flex flex-col gap-4 pt-1">
            <SelectionGroup
              label="Mood"
              options={moodOptions}
              selected={mood}
              setSelected={setMood}
            />

            <SelectionGroup
              label="Stress"
              options={stressOptions}
              selected={stress}
              setSelected={setStress}
              accent="secondary"
            />

            <SelectionGroup
              label="Energy"
              options={energyOptions}
              selected={energy}
              setSelected={setEnergy}
            />
          </div>
        </section>

        {message && (
          <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-error-container text-on-error-container text-body-sm">
            <span className="material-symbols-outlined text-[18px]">
              info
            </span>

            <span>{message}</span>
          </div>
        )}

        {/* Actions */}
        <section className="flex flex-col gap-3 pt-2 pb-12">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-on-surface-variant text-body-sm">
              <span>🔒</span>

              <span>
                Your journal is private and used to build
                your personal reflections.
              </span>
            </div>

            <div className="flex items-center w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="w-full sm:w-auto px-7 py-3 rounded-full bg-primary-container hover:bg-primary text-on-primary text-label-lg flex items-center justify-center gap-2.5 shadow-sm transition-all active:scale-[0.98] disabled:opacity-70"
              >
                <span
                  className={`material-symbols-outlined text-[18px] ${
                    saving ? "spin-slow" : ""
                  }`}
                  style={{
                    fontVariationSettings: "'FILL' 1",
                  }}
                >
                  {saving
                    ? "progress_activity"
                    : "auto_awesome"}
                </span>

                <span>
                  {saving
                    ? "Reflecting on your entry..."
                    : "Save & analyze"}
                </span>
              </button>
            </div>
          </div>

          <p className="text-center sm:text-right text-label-md text-on-surface-variant/80">
            After saving, MINDLY gently reflects on your
            entry to discover patterns over time.
          </p>
        </section>
      </main>

      {/* Success Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-on-surface/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-3xl p-8 max-w-md w-full shadow-xl border border-outline-variant/50 text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-primary-fixed text-primary flex items-center justify-center">
              <span
                className="material-symbols-outlined text-[28px]"
                style={{
                  fontVariationSettings: "'FILL' 1",
                }}
              >
                spa
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="text-headline-sm text-primary">
                Entry saved peacefully
              </h3>

              <p className="text-body-md text-on-surface-variant">
                Your thoughts have been safely recorded.
                MINDLY has added this reflection to your
                personal journey.
              </p>
            </div>

            {savedJournal?.analysis?.emotion && (
              <div className="w-full mt-1 p-4 rounded-2xl bg-surface-container-low text-left">
                <div className="flex items-center gap-2 mb-1">
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    auto_awesome
                  </span>

                  <span className="text-label-lg text-primary">
                    MINDLY noticed
                  </span>
                </div>

                <p className="text-body-sm text-on-surface-variant">
                  Your reflection currently feels{" "}
                  <span className="font-semibold text-on-surface">
                    {savedJournal.analysis.emotion}
                  </span>
                  {savedJournal.analysis.themes?.length
                    ? `, with themes around ${savedJournal.analysis.themes.join(
                        ", "
                      )}.`
                    : "."}
                </p>
              </div>
            )}

            <div className="w-full pt-3 flex flex-col sm:flex-row items-center gap-2 justify-center">
              <button
                type="button"
                onClick={() => navigate("/recent")}
                className="w-full sm:w-auto px-6 py-2.5 rounded-full border border-outline-variant text-on-surface-variant text-label-lg hover:bg-surface-container-low"
              >
                View journal
              </button>

              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="w-full sm:w-auto px-6 py-2.5 rounded-full bg-primary text-on-primary text-label-lg transition hover:bg-primary-container"
              >
                Return to sanctuary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Journal;