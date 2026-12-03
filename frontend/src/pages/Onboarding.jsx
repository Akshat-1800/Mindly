import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { apiRequest } from "../services/api";

const goalsList = [
  { label: "Understanding my emotions", value: "understanding_emotions" },
  { label: "Managing stress", value: "managing_stress" },
  { label: "Reducing overthinking", value: "reducing_overthinking" },
  { label: "Building better habits", value: "building_better_habits" },
  { label: "Staying focused", value: "staying_focused" },
  { label: "Managing procrastination", value: "managing_procrastination" },
  { label: "Improving self-awareness", value: "self_awareness" },
  { label: "Just checking in with myself", value: "checking_in" },
];

const moodDescriptions = [
  "Very low",
  "A bit gentle",
  "Fairly balanced",
  "Comfortable & positive",
  "Very good",
];

const stressDescriptions = [
  "Very calm",
  "Mild tension",
  "Moderate",
  "Elevated",
  "Significant",
];

const energyDescriptions = [
  "Drained",
  "Gentle",
  "Steady",
  "Dynamic",
  "Vibrant",
];

function ScaleSelector({
  title,
  icon,
  value,
  setValue,
  descriptions,
  lowLabel,
  highLabel,
}) {
  return (
    <div className="p-3.5 rounded-xl bg-surface-container-low/60 border border-outline-variant/30">
      <div className="flex items-center justify-between mb-2.5">
        <span className="text-title-md font-semibold flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[18px] text-primary">
            {icon}
          </span>

          {title}
        </span>

        <span className="text-body-sm text-primary font-medium">
          {descriptions[value - 1]}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((level) => {
          let style =
            "bg-surface-container hover:bg-surface-container-high";

          if (level < value) {
            style = "bg-primary/60";
          }

          if (level === value) {
            style = "bg-primary ring-2 ring-primary ring-offset-2";
          }

          return (
            <button
              key={level}
              type="button"
              onClick={() => setValue(level)}
              className={`h-10 rounded-lg transition-colors ${style}`}
              title={`Level ${level}`}
            />
          );
        })}
      </div>

      <div className="flex justify-between mt-2 text-label-md text-on-surface-variant">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  );
}

function Onboarding() {
  const navigate = useNavigate();
  const { currentUser, updateCurrentUser } = useOutletContext();

  const [preferredName, setPreferredName] = useState(
    currentUser.preferredName || currentUser.name || ""
  );
  const [role, setRole] = useState(currentUser.role || "student");
  const [goals, setGoals] = useState(
    Array.isArray(currentUser.goals) ? currentUser.goals : []
  );

  const [mood, setMood] = useState(currentUser.initialCheckIn?.mood ?? 3);
  const [stress, setStress] = useState(currentUser.initialCheckIn?.stress ?? 3);
  const [energy, setEnergy] = useState(currentUser.initialCheckIn?.energy ?? 3);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const toggleGoal = (goal) => {
    setGoals((currentGoals) =>
      currentGoals.includes(goal)
        ? currentGoals.filter((item) => item !== goal)
        : [...currentGoals, goal]
    );
  };

  const saveOnboarding = async () => {
    setMessage("");

    try {
      setLoading(true);

      await apiRequest("/onboarding", {
        method: "POST",
        body: JSON.stringify({
          preferredName,
          role,
          goals,
          initialCheckIn: {
            mood,
            stress,
            energy,
          },
        }),
      });

      updateCurrentUser((user) => ({
        ...user,
        preferredName,
        role,
        goals,
        initialCheckIn: { mood, stress, energy },
        onboardingCompleted: true,
      }));

      navigate("/questionnaire");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface">
      <header className="w-full">
        <div className="flex justify-between items-center max-w-container-max mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <span
                className="material-symbols-outlined text-primary text-[20px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                spa
              </span>
            </div>

            <span className="text-headline-md font-semibold text-primary">
              MINDLY
            </span>
          </div>

          <span className="text-label-lg text-on-surface-variant">
            Need help?
          </span>
        </div>
      </header>

      <main className="w-full max-w-[42rem] mx-auto px-4 py-6 md:py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-label-md mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            <span>Let's get to know you • Step 1 of 2</span>
          </div>

          <h1 className="text-headline-lg font-semibold mb-2">
            A little about you
          </h1>

          <p className="text-body-md text-on-surface-variant max-w-[34rem] mx-auto">
            A few answers will help MINDLY make your experience more relevant
            to you.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-surface-container-low text-on-surface-variant text-body-sm">
            <span className="material-symbols-outlined text-primary text-[18px]">
              lock
            </span>

            You can skip anything you're not comfortable sharing.
          </div>
        </div>

        <div className="space-y-6">
          <section className="custom-warm-card rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-primary">
                face
              </span>

              <h2 className="text-headline-sm font-semibold">About you</h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-label-lg font-semibold mb-2">
                  What should MINDLY call you?
                </label>

                <input
                  value={preferredName}
                  onChange={(event) => setPreferredName(event.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white border border-outline-variant/50 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none"
                  placeholder="Your name or nickname"
                />
              </div>

              <div>
                <span className="block text-label-lg font-semibold mb-2">
                  What best describes you right now?
                </span>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    {
                      value: "student",
                      label: "Student",
                      icon: "school",
                    },
                    {
                      value: "working",
                      label: "Working",
                      icon: "work_outline",
                    },
                  ].map((option) => {
                    const selected = role === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setRole(option.value)}
                        className={`flex items-center justify-between px-4 py-3.5 rounded-xl border transition ${
                          selected
                            ? "border-primary bg-[#EAF2EE] text-primary"
                            : "border-outline-variant/50 bg-white text-on-surface-variant"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined">
                            {option.icon}
                          </span>

                          <span className="font-semibold">
                            {option.label}
                          </span>
                        </div>

                        {selected && (
                          <span className="material-symbols-outlined text-[18px]">
                            check_circle
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          <section className="custom-warm-card rounded-2xl p-6">
            <div className="mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  psychology
                </span>

                <h2 className="text-headline-sm font-semibold">
                  What would you like to work on?
                </h2>
              </div>

              <p className="text-body-sm text-on-surface-variant mt-1">
                Choose anything that feels relevant right now.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {goalsList.map((goal) => {
                const active = goals.includes(goal.value);

                return (
                  <button
                    key={goal.value}
                    type="button"
                    onClick={() => toggleGoal(goal.value)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-label-lg font-semibold transition ${
                      active
                        ? "border-primary bg-[#EAF2EE] text-primary"
                        : "border-transparent bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {active ? "check" : "add"}
                    </span>

                    {goal.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="custom-warm-card rounded-2xl p-6">
            <div className="mb-5">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">
                  tune
                </span>

                <h2 className="text-headline-sm font-semibold">
                  How have you been feeling lately?
                </h2>
              </div>

              <p className="text-body-sm text-on-surface-variant mt-1">
                This gives MINDLY a starting point for your personal baseline.
              </p>
            </div>

            <div className="space-y-6">
              <ScaleSelector
                title="Mood"
                icon="sentiment_satisfied"
                value={mood}
                setValue={setMood}
                descriptions={moodDescriptions}
                lowLabel="Low"
                highLabel="Good"
              />

              <ScaleSelector
                title="Stress"
                icon="air"
                value={stress}
                setValue={setStress}
                descriptions={stressDescriptions}
                lowLabel="Low"
                highLabel="High"
              />

              <ScaleSelector
                title="Energy"
                icon="bolt"
                value={energy}
                setValue={setEnergy}
                descriptions={energyDescriptions}
                lowLabel="Low"
                highLabel="High"
              />
            </div>
          </section>

          <section className="custom-warm-card rounded-2xl p-6">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">
                assignment
              </span>

              <h2 className="text-headline-sm font-semibold">
                A few optional questions
              </h2>
            </div>

            <p className="text-body-sm text-on-surface-variant mt-1 mb-4">
              These questions help establish a starting point for your personal
              context. They are for self-awareness and monitoring, not
              diagnosis.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-surface-container-low border border-outline-variant/40">
              <div>
                <h3 className="text-title-md font-semibold">
                  Wellbeing questionnaire
                </h3>

                <p className="text-body-sm text-on-surface-variant">
                  A short set of questions about how you've been feeling
                  recently.
                </p>
              </div>

              <button
                type="button"
                onClick={saveOnboarding}
                className="px-4 py-2.5 rounded-full border border-primary text-primary hover:bg-[#EAF2EE] font-semibold whitespace-nowrap"
              >
                Start questionnaire →
              </button>
            </div>
          </section>

          {message && (
            <p className="text-center text-body-sm text-error">
              {message}
            </p>
          )}

          <div className="flex justify-center pb-8">
            <button
              type="button"
              onClick={saveOnboarding}
              disabled={loading}
              className="min-w-[200px] px-8 py-3.5 rounded-full bg-primary text-white font-semibold hover:bg-[#1e4438] disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? "Saving..." : "Continue"}

              {!loading && (
                <span className="material-symbols-outlined text-[20px]">
                  arrow_forward
                </span>
              )}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Onboarding;