import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../components/AppLayout";
import { apiRequest } from "../services/api";

function formatFullDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function getDateGroup(dateString) {
  const date = new Date(dateString);
  const today = new Date();

  const startToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const startDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  const difference = Math.round(
    (startToday - startDate) /
      (1000 * 60 * 60 * 24)
  );

  if (difference === 0) {
    return "Today";
  }

  if (difference === 1) {
    return "Yesterday";
  }

  if (difference <= 7) {
    return "Earlier this week";
  }

  return date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function JournalCard({
  journal,
  onRead,
}) {
  const analysis = journal.analysis || {};

  const analyzed =
    analysis.status === "completed" ||
    analysis.status === "analyzed" ||
    Boolean(analysis.emotion) ||
    Boolean(analysis.themes?.length);

  const chips = [];

  if (analysis.emotion) {
    chips.push(analysis.emotion);
  }

  if (Array.isArray(analysis.themes)) {
    chips.push(...analysis.themes);
  }

  const uniqueChips = [
    ...new Set(chips),
  ].slice(0, 3);

  return (
    <article className="group bg-surface-container-lowest border border-outline-variant/80 rounded-[20px] p-6 custom-warm-shadow custom-warm-hover transition-all duration-300 relative">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-headline-sm text-on-surface group-hover:text-primary transition-colors">
              {journal.title ||
                "Untitled reflection"}
            </h2>

            <p className="text-body-sm text-outline mt-0.5">
              {formatFullDate(
                journal.createdAt
              )}
              {" · "}
              {formatTime(
                journal.createdAt
              )}
            </p>
          </div>

          {analyzed ? (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low text-primary border border-primary-fixed-dim/60 shrink-0">
              <span
                className="material-symbols-outlined text-[15px] text-tertiary"
                style={{
                  fontVariationSettings:
                    "'FILL' 1",
                }}
              >
                auto_awesome
              </span>

              <span className="text-[12px] font-semibold">
                MINDLY noticed a few
                patterns
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-surface-container text-outline shrink-0">
              <span className="material-symbols-outlined text-[14px]">
                hourglass_empty
              </span>

              <span className="text-[12px] font-medium">
                Not analyzed yet
              </span>
            </div>
          )}
        </div>

        <p className="text-body-md text-on-surface-variant leading-relaxed line-clamp-2">
          {journal.content}
        </p>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-surface-container">
          <div className="flex items-center gap-2 flex-wrap">
            {uniqueChips.length > 0 ? (
              uniqueChips.map((chip) => (
                <span
                  key={chip}
                  className="px-3 py-1 rounded-full text-label-md bg-surface-container-low text-on-surface-variant"
                >
                  {chip}
                </span>
              ))
            ) : (
              <span className="px-3 py-1 rounded-full text-label-md bg-surface-container-low text-on-surface-variant">
                Journal
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              onRead(journal._id)
            }
            className="inline-flex items-center gap-1 text-label-md font-semibold text-primary group-hover:translate-x-0.5 transition-transform shrink-0"
          >
            Read entry

            <span className="material-symbols-outlined text-[16px]">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

function RecentJournals() {
  const navigate = useNavigate();

  const [journals, setJournals] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [
    selectedJournal,
    setSelectedJournal,
  ] = useState(null);

  const [
    readingJournal,
    setReadingJournal,
  ] = useState(false);

  useEffect(() => {
    async function loadJournals() {
      try {
        setLoading(true);
        setError("");

        const data =
          await apiRequest("/journals");

        const journalData =
          Array.isArray(data)
            ? data
            : data.journals || [];

        setJournals(journalData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadJournals();
  }, []);

  async function handleReadEntry(
    journalId
  ) {
    try {
      setReadingJournal(true);
      setError("");

      const data =
        await apiRequest(
          `/journals/${journalId}`
        );

      setSelectedJournal(
        data.journal || data
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setReadingJournal(false);
    }
  }

  const filteredJournals =
    useMemo(() => {
      const query =
        search.trim().toLowerCase();

      if (!query) {
        return journals;
      }

      return journals.filter(
        (journal) => {
          const title =
            journal.title?.toLowerCase() ||
            "";

          const content =
            journal.content?.toLowerCase() ||
            "";

          const emotion =
            journal.analysis?.emotion?.toLowerCase() ||
            "";

          const themes =
            journal.analysis?.themes
              ?.join(" ")
              .toLowerCase() || "";

          return (
            title.includes(query) ||
            content.includes(query) ||
            emotion.includes(query) ||
            themes.includes(query)
          );
        }
      );
    }, [journals, search]);

  const groupedJournals =
    useMemo(() => {
      return filteredJournals.reduce(
        (groups, journal) => {
          const group =
            getDateGroup(
              journal.createdAt
            );

          if (!groups[group]) {
            groups[group] = [];
          }

          groups[group].push(
            journal
          );

          return groups;
        },
        {}
      );
    }, [filteredJournals]);

  return (
    <AppLayout>
      {/* Top Utility Header */}
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md px-8 py-3.5 flex items-center justify-between border-b border-surface-container">
        <div className="flex items-center gap-2 text-on-surface-variant text-body-sm">
          <span className="material-symbols-outlined text-[16px]">
            calendar_today
          </span>

          <span>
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

          <span className="text-outline-variant">
            •
          </span>

          <span className="text-primary font-medium">
            Safe reflection mode active
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">
              spa
            </span>
          </button>

          <button
            type="button"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">
              notifications
            </span>
          </button>
        </div>
      </header>

      <div className="w-full max-w-5xl mx-auto px-8 py-8">
        <div className="space-y-8">
          {/* Page Heading */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
            <div>
              <h1 className="text-headline-lg text-on-surface tracking-tight">
                Your journal
              </h1>

              <p className="text-body-md text-on-surface-variant mt-1">
                A quiet place to revisit
                what you've been
                experiencing over time.
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate("/journal")
              }
              className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary py-2.5 px-6 rounded-full text-label-lg shadow-sm transition-all active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-[18px]">
                add
              </span>

              <span>
                Write today's journal
              </span>
            </button>
          </div>

          {/* Search */}
          <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl p-3 px-4 flex flex-col md:flex-row items-center justify-between gap-3 custom-warm-shadow">
            <div className="flex items-center gap-3 w-full flex-1 max-w-md">
              <span className="material-symbols-outlined text-outline text-[20px]">
                search
              </span>

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(
                    event.target.value
                  )
                }
                className="w-full bg-transparent border-0 focus:ring-0 focus:outline-none text-on-surface text-body-md placeholder:text-outline/70 p-0"
                placeholder="Search your journals..."
              />
            </div>

            <div className="flex items-center gap-2.5 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-surface-container pt-2 md:pt-0">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant text-label-md border border-outline-variant/40">
                <span className="material-symbols-outlined text-[16px]">
                  calendar_month
                </span>

                <span>
                  All dates
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low text-on-surface-variant text-label-md border border-outline-variant/40">
                <span className="material-symbols-outlined text-[16px]">
                  filter_list
                </span>

                <span>
                  All themes
                </span>
              </div>

              <span className="text-body-sm text-outline pl-1 whitespace-nowrap">
                Showing{" "}
                {
                  filteredJournals.length
                }{" "}
                {filteredJournals.length ===
                1
                  ? "reflection"
                  : "reflections"}
              </span>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="py-16 flex flex-col items-center justify-center text-on-surface-variant">
              <span className="material-symbols-outlined text-[28px] spin-slow text-primary mb-3">
                progress_activity
              </span>

              <p className="text-body-md">
                Gathering your
                reflections...
              </p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl bg-error-container text-on-error-container px-5 py-4 text-body-md">
              {error}
            </div>
          )}

          {/* Empty State */}
          {!loading &&
            !error &&
            journals.length === 0 && (
              <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl py-16 px-6 text-center custom-warm-shadow">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary-fixed text-primary flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined">
                    edit_note
                  </span>
                </div>

                <h2 className="text-headline-sm text-on-surface">
                  Your journal is waiting
                </h2>

                <p className="text-body-md text-on-surface-variant mt-2 max-w-md mx-auto">
                  Your saved reflections
                  will appear here whenever
                  you want to revisit them.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/journal")
                  }
                  className="mt-5 px-6 py-2.5 rounded-full bg-primary text-on-primary text-label-lg"
                >
                  Write your first journal
                </button>
              </div>
            )}

          {/* No Search Results */}
          {!loading &&
            !error &&
            journals.length > 0 &&
            filteredJournals.length ===
              0 && (
              <div className="py-16 text-center">
                <span className="material-symbols-outlined text-outline text-[32px]">
                  search_off
                </span>

                <h2 className="text-title-md mt-3">
                  No matching reflections
                </h2>

                <p className="text-body-sm text-on-surface-variant mt-1">
                  Try searching for another
                  word, emotion or theme.
                </p>
              </div>
            )}

          {/* Journal Timeline */}
          {!loading &&
            !error &&
            filteredJournals.length >
              0 && (
              <div className="space-y-9">
                {Object.entries(
                  groupedJournals
                ).map(
                  ([
                    group,
                    groupJournals,
                  ]) => (
                    <section
                      key={group}
                      className="space-y-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-label-lg text-primary tracking-wide">
                          {group}
                        </span>

                        <div className="h-px flex-1 bg-outline-variant/40" />
                      </div>

                      <div className="space-y-4">
                        {groupJournals.map(
                          (journal) => (
                            <JournalCard
                              key={
                                journal._id
                              }
                              journal={
                                journal
                              }
                              onRead={
                                handleReadEntry
                              }
                            />
                          )
                        )}
                      </div>
                    </section>
                  )
                )}
              </div>
            )}
        </div>

        {/* Privacy Footer */}
        <footer className="mt-14 pt-6 border-t border-surface-container text-center space-y-1.5 pb-8">
          <div className="flex items-center justify-center gap-2 text-on-surface-variant text-label-md">
            <span className="material-symbols-outlined text-[16px] text-primary">
              lock
            </span>

            <span>
              Your journals are private
              and used to build your
              personal reflections.
            </span>
          </div>

          <p className="text-[12px] text-outline">
            MINDLY supports
            self-reflection and does not
            provide medical diagnosis.
          </p>
        </footer>
      </div>

      {/* Loading Journal Modal */}
      {readingJournal && (
        <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-8 calm-card-shadow">
            <span className="material-symbols-outlined text-primary text-3xl spin-slow">
              progress_activity
            </span>
          </div>
        </div>
      )}

      {/* Journal Reader Modal */}
      {selectedJournal &&
        !readingJournal && (
          <div
            className="fixed inset-0 z-50 bg-black/25 backdrop-blur-sm flex items-center justify-center p-5"
            onClick={() =>
              setSelectedJournal(null)
            }
          >
            <article
              className="w-full max-w-2xl max-h-[85vh] overflow-y-auto custom-scrollbar bg-[#fffdf9] border border-outline-variant rounded-3xl shadow-xl p-7 sm:p-9"
              onClick={(event) =>
                event.stopPropagation()
              }
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-5">
                <div>
                  <span className="text-label-md uppercase tracking-wider text-primary font-semibold">
                    Journal entry
                  </span>

                  <h2 className="text-headline-md text-on-surface font-semibold mt-2">
                    {selectedJournal.title ||
                      "Untitled reflection"}
                  </h2>

                  <p className="text-body-sm text-outline mt-1">
                    {new Date(
                      selectedJournal.createdAt
                    ).toLocaleString(
                      "en-IN",
                      {
                        weekday:
                          "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }
                    )}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedJournal(
                      null
                    )
                  }
                  className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined">
                    close
                  </span>
                </button>
              </div>

              {/* Journal Content */}
              <div className="mt-7 pt-6 border-t border-outline-variant/50">
                <p className="text-body-lg text-on-surface leading-8 whitespace-pre-wrap">
                  {
                    selectedJournal.content
                  }
                </p>
              </div>

              {/* Check In */}
              {selectedJournal.checkIn && (
                <div className="mt-7">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      monitoring
                    </span>

                    <span className="text-label-md uppercase tracking-wider text-on-surface-variant font-semibold">
                      Your check-in
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedJournal
                      .checkIn.mood !=
                      null && (
                      <span className="px-3 py-1.5 rounded-full bg-surface-container text-label-md text-on-surface-variant">
                        Mood ·{" "}
                        {
                          selectedJournal
                            .checkIn
                            .mood
                        }
                        /5
                      </span>
                    )}

                    {selectedJournal
                      .checkIn.stress !=
                      null && (
                      <span className="px-3 py-1.5 rounded-full bg-surface-container text-label-md text-on-surface-variant">
                        Stress ·{" "}
                        {
                          selectedJournal
                            .checkIn
                            .stress
                        }
                        /5
                      </span>
                    )}

                    {selectedJournal
                      .checkIn.energy !=
                      null && (
                      <span className="px-3 py-1.5 rounded-full bg-surface-container text-label-md text-on-surface-variant">
                        Energy ·{" "}
                        {
                          selectedJournal
                            .checkIn
                            .energy
                        }
                        /5
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* MINDLY Analysis */}
              {selectedJournal.analysis &&
                (selectedJournal
                  .analysis.emotion ||
                  selectedJournal
                    .analysis.themes
                    ?.length > 0 ||
                  selectedJournal
                    .analysis
                    .reflection) && (
                  <section className="mt-7 rounded-2xl bg-surface-container-low border border-primary/10 p-5">
                    <div className="flex items-center gap-2 text-primary">
                      <span
                        className="material-symbols-outlined text-[18px]"
                        style={{
                          fontVariationSettings:
                            "'FILL' 1",
                        }}
                      >
                        auto_awesome
                      </span>

                      <span className="text-label-md uppercase tracking-wider font-semibold">
                        MINDLY noticed
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                      {selectedJournal
                        .analysis
                        .emotion && (
                        <span className="px-3 py-1 rounded-full bg-primary-fixed text-on-primary-fixed text-label-md">
                          {
                            selectedJournal
                              .analysis
                              .emotion
                          }
                        </span>
                      )}

                      {selectedJournal.analysis.themes?.map(
                        (theme) => (
                          <span
                            key={
                              theme
                            }
                            className="px-3 py-1 rounded-full bg-surface-container-high text-primary text-label-md"
                          >
                            {theme}
                          </span>
                        )
                      )}
                    </div>

                    {selectedJournal
                      .analysis
                      .reflection && (
                      <p className="text-body-md text-on-surface-variant leading-relaxed mt-4">
                        {
                          selectedJournal
                            .analysis
                            .reflection
                        }
                      </p>
                    )}
                  </section>
                )}

              {/* Modal Footer */}
              <div className="mt-7 pt-5 border-t border-outline-variant/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <span className="flex items-center gap-1.5 text-label-md text-outline">
                  <span className="material-symbols-outlined text-[15px] text-primary">
                    lock
                  </span>

                  Private to your
                  MINDLY account
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setSelectedJournal(
                      null
                    )
                  }
                  className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-semibold text-label-lg self-start sm:self-auto"
                >
                  Done
                </button>
              </div>
            </article>
          </div>
        )}
    </AppLayout>
  );
}

export default RecentJournals;