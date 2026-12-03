import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import AppLayout from "../components/AppLayout";
import { apiRequest } from "../services/api";

function formatDate(dateValue) {
  if (!dateValue) return "";

  return new Date(dateValue).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });
}

function formatFullDate() {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

function Dashboard() {
  const navigate = useNavigate();
  const { currentUser } = useOutletContext();

  const [recentJournals, setRecentJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await apiRequest("/journals");
        setRecentJournals(
          Array.isArray(data) ? data : data.journals || []
        );
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <AppLayout>
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex items-center gap-2 text-primary">
            <span className="material-symbols-outlined animate-spin">
              progress_activity
            </span>

            <span>Loading your space...</span>
          </div>
        </div>
      </AppLayout>
    );
  }

  const user = currentUser || {};
  const name = user.preferredName || user.name || "there";

  const initial = name.charAt(0).toUpperCase();
  const latestJournal = recentJournals[0];

  return (
    <AppLayout>
      <header className="w-full max-w-container-max mx-auto px-8 pt-8 pb-4 flex items-center justify-between">
        <div>
          <p className="text-label-md text-on-surface-variant tracking-wide uppercase">
            {formatFullDate()}
          </p>

          <h1 className="text-headline-lg text-on-surface tracking-tight mt-0.5 font-semibold">
            {getGreeting()}, {name}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Notifications"
            className="p-2.5 rounded-full hover:bg-surface-container text-on-surface-variant hover:text-on-surface transition-colors relative"
          >
            <span className="material-symbols-outlined text-[22px]">
              notifications
            </span>

            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-secondary" />
          </button>

          <button
            type="button"
            onClick={() => navigate("/profile")}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-white border border-[#EAE5DE]"
          >
            <div className="w-7 h-7 rounded-full bg-[#EAF2EE] border border-primary-container/20 flex items-center justify-center text-primary-container text-label-md font-bold">
              {initial}
            </div>

            <span className="text-label-md text-on-surface font-medium">
              {name}
            </span>

            <span
              className="w-2 h-2 rounded-full bg-emerald-500"
              title="Mindful state"
            />
          </button>
        </div>
      </header>

      {message && (
        <div className="w-full max-w-container-max mx-auto px-8 pt-4">
          <p className="text-error">{message}</p>
        </div>
      )}

      <div className="w-full max-w-container-max mx-auto px-8 pb-16 flex flex-col gap-8">
        <section>
          <article className="grounded-card rounded-3xl p-8 sm:p-10 border-l-[6px] border-l-primary-container bg-gradient-to-br from-white via-white to-[#F6F8F6] relative overflow-hidden shadow-sm">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-[#EAF2EE] flex items-center justify-center text-primary-container">
                    <span className="material-symbols-outlined text-[22px]">
                      edit_note
                    </span>
                  </div>

                  <h2 className="text-headline-lg font-semibold tracking-tight">
                    Your journal
                  </h2>
                </div>

                <p className="text-body-lg text-on-surface-variant mt-2 leading-relaxed">
                  Take a few minutes to check in with yourself and put your
                  thoughts into words.
                </p>

                <div className="flex items-center gap-2 text-label-md text-outline mt-4">
                  <span className="material-symbols-outlined text-[16px]">
                    schedule
                  </span>

                  <span>
                    {latestJournal
                      ? `Last saved: ${formatDate(latestJournal.createdAt)}`
                      : "No journal entries yet"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/journal")}
                className="flex items-center gap-3 px-7 py-4 rounded-full bg-primary-container text-white text-base font-semibold shadow-md hover:bg-[#345c4f] active:scale-[0.98] transition-all"
              >
                <span className="material-symbols-outlined text-[22px]">
                  edit_note
                </span>

                <span>Write today's journal</span>
              </button>
            </div>
          </article>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <article className="amber-soft-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F5E6CF] text-on-secondary-container text-label-md font-semibold">
                  <span className="material-symbols-outlined text-[15px]">
                    lightbulb
                  </span>

                  <span>A pattern from your entries</span>
                </span>
              </div>

              <h3 className="text-title-md font-semibold mb-2">
                Something to notice
              </h3>

              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Keep journaling and MINDLY will begin highlighting patterns
                across your reflections.
              </p>
            </div>

            <div className="pt-6 mt-4 border-t border-[#F5E9D7]">
              <button
                type="button"
                onClick={() => navigate("/insights")}
                className="text-label-lg text-primary font-bold hover:underline inline-flex items-center gap-1.5"
              >
                View insight

                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </button>
            </div>
          </article>

          <article className="grounded-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-[#EAF2EE] flex items-center justify-center text-primary-container">
                  <span className="material-symbols-outlined text-[20px]">
                    forum
                  </span>
                </div>

                <span className="text-label-md text-outline font-medium">
                  MINDLY Companion
                </span>
              </div>

              <h3 className="text-title-md font-semibold mb-2">
                Want to talk something through?
              </h3>

              <p className="text-body-md text-on-surface-variant leading-relaxed">
                Continue your conversation with MINDLY whenever you need a
                space to reflect.
              </p>
            </div>

            <div className="pt-6 mt-4 border-t border-[#EAE5DE]">
              <button
                type="button"
                onClick={() => navigate("/chat")}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#EAF2EE] text-primary text-label-lg font-semibold hover:bg-[#dce8e2]"
              >
                <span className="material-symbols-outlined text-[18px]">
                  chat_bubble_outline
                </span>

                <span>Continue chat</span>
              </button>
            </div>
          </article>
        </section>

        <section className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-headline-sm font-semibold">
                Recent journals
              </h2>

              <p className="text-body-sm text-on-surface-variant mt-0.5">
                Your private reflections and personal notes
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/recent")}
              className="text-label-lg text-primary font-semibold hover:underline flex items-center gap-1"
            >
              <span>View all entries</span>

              <span className="material-symbols-outlined text-[16px]">
                arrow_forward
              </span>
            </button>
          </div>

          {recentJournals.length === 0 ? (
            <div className="grounded-card rounded-2xl p-8 text-center">
              <span className="material-symbols-outlined text-primary text-[30px]">
                menu_book
              </span>

              <h3 className="text-title-md font-semibold mt-3">
                Your journal is waiting
              </h3>

              <p className="text-body-sm text-on-surface-variant mt-1">
                Write your first reflection and it will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {recentJournals.slice(0, 3).map((journal) => (
                <article
                  key={journal.id || journal._id}
                  onClick={() => navigate("/recent")}
                  className="grounded-card rounded-2xl p-5 flex flex-col justify-between hover:border-primary/40 group cursor-pointer"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="text-label-md text-outline font-medium">
                        {formatDate(journal.createdAt)}
                      </span>

                      <span className="material-symbols-outlined text-outline group-hover:text-primary text-[18px]">
                        bookmark_border
                      </span>
                    </div>

                    <h3 className="text-title-md text-on-surface font-semibold group-hover:text-primary transition-colors leading-snug">
                      {journal.title || "Untitled reflection"}
                    </h3>

                    <p className="text-body-sm text-on-surface-variant mt-2 line-clamp-3 leading-relaxed">
                      {journal.content}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#EAE5DE] flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-[#EAF2EE] text-primary text-label-md font-medium">
                      {journal.analysis?.emotion || "Reflection"}
                    </span>

                    <span className="text-label-md text-outline">
                      Journal
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}

export default Dashboard;