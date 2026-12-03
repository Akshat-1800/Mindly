import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../components/AppLayout";
import { apiRequest } from "../services/api";

function IndicatorCard({
  label,
  value,
  description,
  accent = "primary",
}) {
  const accentClasses = {
    primary: "bg-primary text-primary",
    secondary: "bg-secondary text-secondary",
    tertiary: "bg-tertiary text-tertiary",
  };

  const classes =
    accentClasses[accent] || accentClasses.primary;

  const [dotClass, textClass] = classes.split(" ");

  return (
    <div className="flex flex-col gap-2 p-4 rounded-xl bg-surface-container-low border border-outline-variant/40">
      <div className="flex items-center justify-between gap-3">
        <span className="text-label-md text-outline uppercase tracking-wider font-semibold">
          {label}
        </span>

        <span className="text-label-md text-outline">
          Your reference
        </span>
      </div>

      <div className="flex items-center gap-2 mt-1">
        <span
          className={`w-2.5 h-2.5 rounded-full ${dotClass}`}
        />

        <span
          className={`text-title-md font-semibold ${textClass}`}
        >
          {value}
        </span>
      </div>

      <p className="text-body-sm text-on-surface-variant mt-1">
        {description}
      </p>
    </div>
  );
}

function Insights() {
  const navigate = useNavigate();

  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadInsights() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/insights");

        setInsights(data.insights || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadInsights();
  }, []);

  const baseline =
    insights?.baseline ||
    insights?.personalBaseline ||
    {};

  const themes =
    insights?.commonThemes ||
    insights?.themes ||
    [];

  const emotions =
    insights?.commonEmotions ||
    insights?.emotions ||
    [];

  const highlight =
    insights?.highlight ||
    insights?.highlightedInsight ||
    "As you continue journaling, MINDLY will gradually notice recurring themes in your reflections.";

  function baselineValue(value) {
    if (
      value === undefined ||
      value === null
    ) {
      return "Building";
    }

    if (typeof value === "number") {
      return `${value} / 5`;
    }

    return String(value);
  }

  return (
    <AppLayout>
      {/* Top context bar */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-surface-container">
        <div className="flex justify-between items-center w-full px-8 lg:px-12 py-4 max-w-container-max mx-auto">
          <span className="text-label-md text-outline tracking-wide">
            {new Date().toLocaleDateString(
              "en-IN",
              {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              }
            )}
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="p-2 rounded-full hover:bg-surface-container text-on-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined text-xl">
                notifications
              </span>
            </button>

            <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-semibold text-xs border border-primary/20">
              M
            </div>
          </div>
        </div>
      </header>

      <main className="px-8 lg:px-12 py-8 max-w-container-max mx-auto w-full flex flex-col gap-9">
        {/* Heading */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant pb-6">
          <div>
            <h1 className="text-headline-lg text-on-surface tracking-tight font-semibold">
              Your patterns
            </h1>

            <p className="text-body-md text-outline mt-1">
              A look at what you've been noticing and
              experiencing over time.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant text-body-sm text-on-surface calm-card-shadow self-start">
            <span className="material-symbols-outlined text-sm text-primary">
              calendar_today
            </span>

            <span className="font-medium">
              Your recent reflections
            </span>
          </div>
        </section>

        {loading && (
          <div className="py-20 flex flex-col items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-primary text-[30px] spin-slow">
              progress_activity
            </span>

            <p className="text-body-md mt-3">
              Looking across your reflections...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="rounded-2xl bg-error-container text-on-error-container p-5">
            {error}
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Personal baseline */}
            <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 lg:p-7 calm-card-shadow">
              <h2 className="text-headline-sm text-on-surface font-semibold">
                Your personal baseline
              </h2>

              <p className="text-body-md text-outline max-w-3xl mt-1 mb-6">
                Based on the initial check-in you shared
                with MINDLY.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <IndicatorCard
                  label="Mood"
                  value={baselineValue(
                    baseline.mood
                  )}
                  description="A personal reference for how you described your mood when starting."
                  accent="primary"
                />

                <IndicatorCard
                  label="Stress"
                  value={baselineValue(
                    baseline.stress
                  )}
                  description="A reference point for the stress level you initially shared."
                  accent="secondary"
                />

                <IndicatorCard
                  label="Energy"
                  value={baselineValue(
                    baseline.energy
                  )}
                  description="A reference for the energy level you reported during your first check-in."
                  accent="tertiary"
                />
              </div>

              <div className="mt-4 pt-3 border-t border-outline-variant/40 flex items-center gap-2 text-label-md text-outline">
                <span className="material-symbols-outlined text-sm">
                  info
                </span>

                <span>
                  A personal reference point, not a
                  clinical benchmark.
                </span>
              </div>
            </section>

            {/* Highlight */}
            <section className="relative rounded-2xl bg-surface-container-low/90 border border-primary-container/20 p-7 lg:p-8 calm-card-shadow overflow-hidden">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <span
                    className="material-symbols-outlined text-primary text-xl"
                    style={{
                      fontVariationSettings:
                        "'FILL' 1",
                    }}
                  >
                    auto_awesome
                  </span>

                  <span className="text-label-md uppercase tracking-wider font-bold text-primary">
                    Something to notice
                  </span>
                </div>

                <blockquote className="text-body-lg sm:text-headline-sm text-on-surface leading-relaxed max-w-4xl font-medium">
                  “{highlight}”
                </blockquote>

                <div className="pt-4 border-t border-outline-variant/50">
                  <span className="text-body-sm text-on-surface-variant">
                    ✨ Based on your journal history
                  </span>
                </div>
              </div>
            </section>

            {/* Themes + emotions */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Themes */}
              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 lg:p-7 calm-card-shadow">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-headline-sm text-on-surface font-semibold">
                    Themes showing up lately
                  </h3>

                  <span className="material-symbols-outlined text-outline">
                    category
                  </span>
                </div>

                <p className="text-body-sm text-outline mb-6">
                  Topics appearing across your writing.
                </p>

                {themes.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {themes.map(
                      (theme, index) => {
                        const label =
                          typeof theme ===
                          "string"
                            ? theme
                            : theme.theme ||
                              theme.name ||
                              "Theme";

                        const count =
                          typeof theme ===
                          "object"
                            ? theme.count
                            : null;

                        return (
                          <div
                            key={`${label}-${index}`}
                            className="p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/30 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-2 h-2 rounded-full bg-primary shrink-0" />

                              <span className="text-body-md text-on-surface font-medium">
                                {label}
                              </span>
                            </div>

                            {count !==
                              undefined &&
                              count !== null && (
                                <span className="text-label-md text-outline">
                                  {count}
                                </span>
                              )}
                          </div>
                        );
                      }
                    )}
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-surface-container-low text-body-sm text-on-surface-variant">
                    Keep journaling and your recurring
                    themes will begin appearing here.
                  </div>
                )}
              </div>

              {/* Emotions */}
              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 lg:p-7 calm-card-shadow">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-headline-sm text-on-surface font-semibold">
                    Emotions you've expressed
                  </h3>

                  <span className="material-symbols-outlined text-outline">
                    sentiment_satisfied
                  </span>
                </div>

                <p className="text-body-sm text-outline mb-6">
                  Emotional context noticed in your
                  analyzed journals.
                </p>

                {emotions.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    {emotions.map(
                      (emotion, index) => {
                        const label =
                          typeof emotion ===
                          "string"
                            ? emotion
                            : emotion.emotion ||
                              emotion.name ||
                              "Emotion";

                        const count =
                          typeof emotion ===
                          "object"
                            ? emotion.count
                            : null;

                        return (
                          <div
                            key={`${label}-${index}`}
                            className="flex items-center justify-between p-3.5 rounded-xl bg-surface-container-low/70 border border-outline-variant/30"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="w-2 h-2 rounded-full bg-primary" />

                              <span className="text-body-md text-on-surface font-semibold">
                                {label}
                              </span>
                            </div>

                            <span className="text-label-md px-3 py-1 rounded-full bg-surface-container-high text-primary font-medium">
                              {count
                                ? `${count} ${
                                    count === 1
                                      ? "entry"
                                      : "entries"
                                  }`
                                : "Noticed"}
                            </span>
                          </div>
                        );
                      }
                    )}
                  </div>
                ) : (
                  <div className="p-5 rounded-xl bg-surface-container-low text-body-sm text-on-surface-variant">
                    Emotional patterns will become more
                    useful as you add more reflections.
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-outline-variant/40 flex items-center gap-2 text-label-md text-outline">
                  <span className="material-symbols-outlined text-sm">
                    nature_people
                  </span>

                  <span>
                    Every emotion provides context.
                    Presence is not a score.
                  </span>
                </div>
              </div>
            </section>

            {/* Current prototype capability */}
            <section>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-headline-sm text-on-surface font-semibold">
                    Patterns in your entries
                  </h3>

                  <p className="text-body-sm text-outline">
                    Gentle observations from your
                    current journal analysis.
                  </p>
                </div>

                <span className="inline-flex items-center gap-1 text-label-md px-3 py-1 rounded-full bg-surface-container text-on-surface-variant self-start">
                  <span className="material-symbols-outlined text-xs">
                    verified
                  </span>

                  Prototype observations • Not a
                  diagnosis
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 calm-card-shadow">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-primary mb-3">
                    <span className="material-symbols-outlined text-lg">
                      psychology_alt
                    </span>
                  </div>

                  <h4 className="text-title-md text-on-surface font-semibold">
                    Emotional context
                  </h4>

                  <p className="text-body-sm text-on-surface-variant leading-relaxed mt-2">
                    MINDLY currently identifies broad
                    emotional context from individual
                    journal entries.
                  </p>
                </div>

                <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 calm-card-shadow">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-secondary mb-3">
                    <span className="material-symbols-outlined text-lg">
                      category
                    </span>
                  </div>

                  <h4 className="text-title-md text-on-surface font-semibold">
                    Recurring themes
                  </h4>

                  <p className="text-body-sm text-on-surface-variant leading-relaxed mt-2">
                    Themes from analyzed entries are
                    combined to show what has been
                    appearing repeatedly.
                  </p>
                </div>

                <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 calm-card-shadow">
                  <div className="w-8 h-8 rounded-lg bg-surface-container-high flex items-center justify-center text-tertiary mb-3">
                    <span className="material-symbols-outlined text-lg">
                      timeline
                    </span>
                  </div>

                  <h4 className="text-title-md text-on-surface font-semibold">
                    Growing over time
                  </h4>

                  <p className="text-body-sm text-on-surface-variant leading-relaxed mt-2">
                    More detailed longitudinal patterns
                    will become meaningful as more
                    journal history is available.
                  </p>
                </div>
              </div>
            </section>

            {/* Reflection */}
            <section className="bg-surface-container-low rounded-2xl border-l-4 border-primary p-6 lg:p-7 calm-card-shadow">
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="material-symbols-outlined text-primary text-lg"
                  style={{
                    fontVariationSettings:
                      "'FILL' 1",
                  }}
                >
                  spa
                </span>

                <span className="text-label-md uppercase tracking-wider font-semibold text-primary">
                  A reflection for you
                </span>
              </div>

              <p className="text-body-lg text-on-surface font-medium leading-relaxed">
                Your journal does not need to produce a
                conclusion every day. Over time, the
                experiences you record can make your
                personal patterns easier to notice.
              </p>
            </section>

            {/* Navigation cards */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 calm-card-shadow flex flex-col justify-between gap-5">
                <div>
                  <span className="material-symbols-outlined text-primary text-2xl">
                    menu_book
                  </span>

                  <h4 className="text-headline-sm text-on-surface mt-2">
                    Explore your journals
                  </h4>

                  <p className="text-body-md text-outline mt-1">
                    Revisit the entries behind these
                    patterns.
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/recent")
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-surface-container hover:bg-surface-container-high text-primary font-semibold text-label-lg transition-colors"
                  >
                    View journal history

                    <span className="material-symbols-outlined text-sm">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/60 p-6 calm-card-shadow flex flex-col justify-between gap-5">
                <div>
                  <span className="material-symbols-outlined text-primary text-2xl">
                    chat_bubble
                  </span>

                  <h4 className="text-headline-sm text-on-surface mt-2">
                    Want to talk about a pattern?
                  </h4>

                  <p className="text-body-md text-outline mt-1">
                    Explore what you're noticing with
                    MINDLY in conversation.
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate("/chat")
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-container text-on-primary font-semibold text-label-lg transition-colors shadow-sm"
                  >
                    Talk it through in chat

                    <span className="material-symbols-outlined text-sm">
                      arrow_forward
                    </span>
                  </button>
                </div>
              </div>
            </section>

            <footer className="pt-6 pb-10 border-t border-outline-variant/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-label-md text-outline">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-primary">
                  lock
                </span>

                <span>
                  Your insights are based on information
                  you've shared with MINDLY.
                </span>
              </div>

              <div className="max-w-xl sm:text-right">
                MINDLY provides wellness reflections for
                self-awareness. It does not diagnose or
                replace professional care.
              </div>
            </footer>
          </>
        )}
      </main>
    </AppLayout>
  );
}

export default Insights;