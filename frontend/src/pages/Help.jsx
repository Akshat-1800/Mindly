import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AppLayout from "../components/AppLayout";
import { apiRequest } from "../services/api";

function Help() {
  const navigate = useNavigate();

  const [helpData, setHelpData] =
    useState(null);

  useEffect(() => {
    async function loadHelp() {
      try {
        const data =
          await apiRequest("/help");

        setHelpData(data.help || data);
      } catch (err) {
        console.error(
          "Could not load help data:",
          err
        );
      }
    }

    loadHelp();
  }, []);

  return (
    <AppLayout>
      <header className="sticky top-0 z-30 bg-surface/90 backdrop-blur-md border-b border-surface-container">
        <div className="flex justify-between items-center px-8 py-4 max-w-container-max mx-auto">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px]">
              calendar_today
            </span>

            <span className="text-body-sm">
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
          </div>

          <span className="material-symbols-outlined text-primary">
            shield_with_heart
          </span>
        </div>
      </header>

      <main className="px-6 py-10 max-w-4xl mx-auto w-full flex flex-col gap-8">
        {/* Heading */}
        <section>
          <div className="inline-flex items-center gap-2 text-primary font-medium text-label-md">
            <span
              className="material-symbols-outlined text-[18px]"
              style={{
                fontVariationSettings:
                  "'FILL' 1",
              }}
            >
              shield_with_heart
            </span>

            Care, clarity & reassurance
          </div>

          <h1 className="text-headline-md font-semibold mt-2">
            Help & Safety
          </h1>

          <p className="text-body-md text-on-surface-variant mt-1 max-w-2xl">
            A little guidance on using MINDLY
            safely and knowing when to reach out
            for more support.
          </p>
        </section>

        {/* Purpose and limits */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <article className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl p-6 calm-card-shadow">
            <div className="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center mb-4">
              <span
                className="material-symbols-outlined"
                style={{
                  fontVariationSettings:
                    "'FILL' 1",
                }}
              >
                spa
              </span>
            </div>

            <h2 className="text-title-md mb-3">
              What MINDLY is here for
            </h2>

            <p className="text-body-md text-on-surface-variant leading-relaxed">
              {helpData?.purpose ||
                "MINDLY is a personal wellness and self-awareness space. It helps you reflect on experiences, notice patterns in your journals, and explore practical ways to support your wellbeing."}
            </p>

            <div className="mt-6 pt-4 border-t border-outline-variant/40 flex items-center gap-2 text-primary text-label-md">
              <span className="material-symbols-outlined text-[16px]">
                check_circle
              </span>

              Reflective wellness companion
            </div>
          </article>

          <article className="bg-surface-container-low border border-outline-variant/60 rounded-2xl p-6 calm-card-shadow">
            <div className="w-10 h-10 rounded-xl bg-surface-container text-on-surface-variant flex items-center justify-center mb-4">
              <span className="material-symbols-outlined">
                info
              </span>
            </div>

            <h2 className="text-title-md mb-3">
              What MINDLY is not
            </h2>

            <ul className="space-y-3 text-body-sm text-on-surface-variant">
              <li>
                • MINDLY does not diagnose
                mental health conditions.
              </li>

              <li>
                • It does not replace a doctor,
                therapist, counselor, or other
                qualified professional.
              </li>

              <li>
                • Automated reflections may be
                incomplete or inaccurate.
              </li>

              <li>
                • A pattern in a journal does
                not mean you have a mental
                health condition.
              </li>
            </ul>

            {helpData?.limitations && (
              <p className="mt-4 text-label-md text-outline">
                {helpData.limitations}
              </p>
            )}
          </article>
        </section>

        {/* Professional help */}
        <section className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl p-6 sm:p-7 calm-card-shadow">
          <div className="flex items-center gap-2 text-primary mb-1">
            <span className="material-symbols-outlined">
              nature_people
            </span>

            <span className="text-label-md">
              Gentle guidance
            </span>
          </div>

          <h2 className="text-headline-sm mb-2">
            When it may help to talk to someone
          </h2>

          <p className="text-body-md text-on-surface-variant max-w-2xl">
            If something has been affecting your
            daily life, relationships, studies,
            work, or ability to cope, talking
            with someone you trust or a
            qualified professional can be a
            helpful next step.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            {[
              [
                "hourglass_empty",
                "You've been struggling for a while.",
              ],
              [
                "task_alt",
                "Everyday responsibilities are becoming difficult to manage.",
              ],
              [
                "psychology_alt",
                "You feel overwhelmed and are not sure how to handle it.",
              ],
              [
                "favorite",
                "You would simply feel better talking to someone who can support you.",
              ],
            ].map(([icon, text]) => (
              <div
                key={text}
                className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-start gap-3"
              >
                <div className="w-8 h-8 rounded-lg bg-surface-container-highest text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[18px]">
                    {icon}
                  </span>
                </div>

                <p className="text-body-md font-medium">
                  {text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Immediate safety */}
        <section className="bg-surface-container-lowest border-2 border-secondary/30 rounded-2xl p-6 sm:p-7 calm-card-shadow">
          <div className="flex items-center gap-2 text-secondary text-label-md font-medium">
            <span className="material-symbols-outlined">
              volunteer_activism
            </span>

            Immediate care & safety
          </div>

          <h2 className="text-headline-sm mt-3">
            If you feel that you may hurt
            yourself or someone else
          </h2>

          <p className="text-body-md text-on-surface-variant leading-relaxed mt-3 max-w-2xl">
            {helpData?.emergencyNotice ||
              "If you are in immediate danger or feel unable to keep yourself safe, contact your local emergency service or go to the nearest emergency department. You can also contact a trusted person who can stay with you while you get support."}
          </p>

          <div className="mt-5 p-4 rounded-xl bg-surface-container-low text-body-sm text-on-surface-variant">
            MINDLY itself is not an emergency
            response service.
          </div>
        </section>

        {/* Privacy + AI */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <article className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl p-6 calm-card-shadow">
            <span className="material-symbols-outlined text-primary">
              lock_outline
            </span>

            <h2 className="text-title-md mt-3">
              Your privacy matters
            </h2>

            <p className="text-body-md text-on-surface-variant mt-2">
              Your journals, questionnaire
              responses and personal reflections
              are part of your personal MINDLY
              experience.
            </p>

            <div className="flex flex-wrap gap-2 mt-5">
              {[
                "Journal entries",
                "Wellness check-ins",
                "Questionnaires",
                "Personal context",
              ].map((item) => (
                <span
                  key={item}
                  className="px-3 py-1 rounded-full bg-surface-container-low text-label-md"
                >
                  {item}
                </span>
              ))}
            </div>
          </article>

          <article className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl p-6 calm-card-shadow">
            <span className="material-symbols-outlined text-primary">
              auto_awesome
            </span>

            <h2 className="text-title-md mt-3">
              About automated reflections
            </h2>

            <p className="text-body-md text-on-surface-variant mt-2">
              {helpData?.aiNotice ||
                "MINDLY uses automated analysis to help identify themes and support reflections. These outputs can make mistakes and should be used as prompts for self-awareness rather than diagnosis or professional assessment."}
            </p>
          </article>
        </section>

        {/* Next steps */}
        <section>
          <h2 className="text-headline-sm">
            Helpful next steps
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl p-6 calm-card-shadow">
              <span className="material-symbols-outlined text-primary">
                edit_note
              </span>

              <h3 className="text-title-md mt-2">
                Write in your journal
              </h3>

              <p className="text-body-md text-on-surface-variant mt-1">
                Take a moment to put your
                thoughts into words.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/journal")
                }
                className="mt-5 px-5 py-2.5 rounded-full bg-primary text-on-primary"
              >
                Write today's journal
              </button>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-2xl p-6 calm-card-shadow">
              <span className="material-symbols-outlined text-primary">
                forum
              </span>

              <h3 className="text-title-md mt-2">
                Talk it through
              </h3>

              <p className="text-body-md text-on-surface-variant mt-1">
                Explore something that's been
                on your mind with MINDLY.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/chat")
                }
                className="mt-5 px-5 py-2.5 rounded-full bg-surface-container-highest text-primary"
              >
                Open chat
              </button>
            </div>
          </div>
        </section>

        <footer className="pt-6 pb-8 border-t border-outline-variant/60 text-body-sm text-outline text-center">
          MINDLY is intended for wellness and
          self-reflection. It does not diagnose
          conditions or replace professional
          medical or mental-health care.
        </footer>
      </main>
    </AppLayout>
  );
}

export default Help;