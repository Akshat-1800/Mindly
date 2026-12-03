import { useOutletContext } from "react-router-dom";
import AppLayout from "../components/AppLayout";

const goalLabels = {
  understanding_emotions: "Understanding emotions",
  managing_stress: "Managing stress",
  reducing_overthinking: "Reducing overthinking",
  building_better_habits: "Building better habits",
  staying_focused: "Staying focused",
  managing_procrastination: "Managing procrastination",
  self_awareness: "Self-awareness",
  checking_in: "Checking in",
};

function formatRole(role) {
  if (role === "student") return "Student";
  if (role === "working") return "Working";
  return role || "Not specified";
}

function formatMemberSince(dateValue) {
  if (!dateValue) return "";

  return new Date(dateValue).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
}

function Profile() {
  const { currentUser: user } = useOutletContext();
  const name = user?.preferredName || user?.name || "MINDLY user";
  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const goals = Array.isArray(user?.goals) ? user.goals : [];
  const initialCheckIn = user?.initialCheckIn;
  const hasInitialCheckIn = Boolean(
    initialCheckIn &&
      ["mood", "stress", "energy"].some(
        (field) => initialCheckIn[field] !== undefined
      )
  );
  const hasMemberSince = Boolean(user?.createdAt);

  return (
    <AppLayout>
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-surface-container">
        <div className="flex justify-between items-center px-8 py-4 max-w-container-max mx-auto">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px]">
              calendar_today
            </span>
            <span className="text-body-sm">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          {user && (
            <div className="flex items-center gap-2.5 py-1 px-2.5 rounded-full bg-surface-container-low border border-outline-variant">
              <div className="w-7 h-7 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-label-md font-semibold">
                {initials}
              </div>
              <span className="text-label-lg pr-1">{name}</span>
            </div>
          )}
        </div>
      </header>

      <main className="px-8 pb-16 pt-8 max-w-container-max w-full mx-auto">
        <div className="max-w-[56rem] mx-auto space-y-8">
          <div>
            <h1 className="text-headline-md text-on-surface font-semibold">
              Your profile
            </h1>
            <p className="text-body-md text-on-surface-variant mt-1">
              The information you have shared with MINDLY.
            </p>
          </div>

          {user && (
            <>
              <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-6 sm:p-7 calm-card-shadow">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 rounded-full bg-primary-fixed flex items-center justify-center text-primary text-headline-sm font-semibold ring-4 ring-surface-container-low">
                    {initials}
                  </div>
                  <div>
                    <h2 className="text-headline-sm text-on-surface">{name}</h2>
                    <p className="text-body-md text-on-surface-variant mt-1">
                      {formatRole(user.role)}
                    </p>
                  </div>
                </div>
              </section>

              <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-6 sm:p-7 calm-card-shadow">
                <h2 className="text-title-md text-on-surface">
                  Personal information
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                  {[
                    ["Name", user.name],
                    ["Preferred name", user.preferredName || "Not set"],
                    ["Email", user.email],
                    ["Age", user.age ?? "Not provided"],
                    ["Role", formatRole(user.role)],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-4"
                    >
                      <p className="text-label-md text-on-surface-variant">
                        {label}
                      </p>
                      <p className="text-body-md text-on-surface font-medium mt-1 break-words">
                        {value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-6 sm:p-7 calm-card-shadow">
                <h2 className="text-title-md text-on-surface">Personal goals</h2>
                <p className="text-body-sm text-on-surface-variant mt-1">
                  Areas you selected during onboarding.
                </p>
                <div className="flex flex-wrap gap-2 mt-6">
                  {goals.length > 0 ? (
                    goals.map((goal) => (
                      <span
                        key={goal}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container text-body-sm"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                        {goalLabels[goal] || goal}
                      </span>
                    ))
                  ) : (
                    <span className="text-body-sm text-outline">
                      No goals selected yet.
                    </span>
                  )}
                </div>
              </section>

              {hasInitialCheckIn && (
                <section className="bg-surface-container-low rounded-2xl border border-outline-variant p-6 sm:p-7">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-surface-container-highest flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined text-[20px]">
                        tune
                      </span>
                    </div>
                    <div>
                      <h2 className="text-title-md">Your starting point</h2>
                      <p className="text-body-sm text-on-surface-variant mt-1">
                        Your personal check-in baseline from onboarding.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6">
                    {[
                      ["Mood", initialCheckIn.mood],
                      ["Stress", initialCheckIn.stress],
                      ["Energy", initialCheckIn.energy],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/60"
                      >
                        <p className="text-label-md text-on-surface-variant">
                          {label}
                        </p>
                        <p className="text-headline-sm text-on-surface font-semibold mt-1">
                          {value === undefined ? "Not provided" : `${value} / 5`}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {hasMemberSince && (
                <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-6 sm:p-7 calm-card-shadow">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-title-md text-on-surface">
                        Account information
                      </h2>
                      <p className="text-body-sm text-on-surface-variant mt-1">
                        Member since
                      </p>
                    </div>
                    <span className="text-body-md text-on-surface font-medium">
                      {formatMemberSince(user.createdAt)}
                    </span>
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </AppLayout>
  );
}

export default Profile;
