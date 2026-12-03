import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { apiRequest } from "../services/api";

const questions = [
  "Feeling nervous, anxious, or on edge",
  "Not being able to stop or control worrying",
  "Worrying too much about different things",
  "Trouble relaxing",
  "Being so restless that it is hard to sit still",
  "Becoming easily annoyed or irritable",
  "Feeling afraid as if something awful might happen",
];

const options = [
  {
    score: 0,
    label: "Not at all",
    description: "0 days",
  },
  {
    score: 1,
    label: "Several days",
    description: "1–6 days",
  },
  {
    score: 2,
    label: "More than half the days",
    description: "7–11 days",
  },
  {
    score: 3,
    label: "Nearly every day",
    description: "12–14 days",
  },
];

function Questionnaire() {
  const navigate = useNavigate();
  const { currentUser, updateCurrentUser } = useOutletContext();

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answers, setAnswers] = useState(
    Array(questions.length).fill(null)
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(
    currentUser.questionnaireCompleted === true
  );

  const selectedAnswer = answers[currentQuestion];

  const selectAnswer = (score) => {
    const updatedAnswers = [...answers];

    updatedAnswers[currentQuestion] = score;

    setAnswers(updatedAnswers);
    setMessage("");
  };

  const handleNext = () => {
    if (selectedAnswer === null) {
      setMessage("Please select an answer before continuing.");
      return;
    }

    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setMessage("");
      return;
    }

    submitQuestionnaire();
  };

  const handleBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setMessage("");
    } else {
      navigate("/onboarding");
    }
  };

  const submitQuestionnaire = async () => {
    try {
      setLoading(true);
      setMessage("");

      const formattedAnswers = answers.map((score, index) => ({
        questionId: index + 1,
        score,
      }));

      await apiRequest("/questionnaires/gad7", {
        method: "POST",
        body: JSON.stringify({
          answers: formattedAnswers,
        }),
      });

      updateCurrentUser((user) => ({
        ...user,
        questionnaireCompleted: true,
      }));

      setCompleted(true);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const progressPercentage =
    ((currentQuestion + 1) / questions.length) * 100;

  if (completed) {
    return (
      <div className="min-h-screen bg-background text-on-surface flex flex-col">
        <header className="w-full bg-surface">
          <div className="flex items-center justify-center max-w-2xl mx-auto h-20">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary-container text-white flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">
                  spa
                </span>
              </div>

              <span className="text-title-md font-semibold">
                MINDLY
              </span>
            </div>
          </div>
        </header>

        <main className="w-full max-w-2xl mx-auto px-4 py-8 flex-1 flex items-center">
          <div className="w-full bg-white border border-surface-container-high rounded-2xl p-6 md:p-10 calm-card-shadow text-center space-y-6">
            <div className="w-14 h-14 mx-auto rounded-full bg-surface-container-low text-primary flex items-center justify-center border border-surface-variant">
              <span className="material-symbols-outlined text-[28px]">
                check_circle
              </span>
            </div>

            <div>
              <h2 className="text-headline-lg font-semibold">
                You're all set
              </h2>

              <p className="text-body-lg text-on-surface-variant mt-2">
                Your responses have been added to your personal MINDLY
                context.
              </p>
            </div>

            <div className="text-left bg-surface-container-low border border-surface-variant rounded-2xl p-5 md:p-6 max-w-xl mx-auto">
              <div className="flex items-center gap-2 text-primary font-semibold mb-2">
                <span className="material-symbols-outlined">
                  psychology
                </span>

                <span>What happens next?</span>
              </div>

              <p className="text-body-md text-on-surface-variant">
                MINDLY can use this starting point together with your
                journals, check-ins, and future reflections to better
                understand changes over time.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setCompleted(false);
                  setCurrentQuestion(0);
                }}
                className="px-5 py-3 rounded-xl border border-surface-container-high text-on-surface-variant hover:bg-surface-container-low"
              >
                Review questions
              </button>

              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-primary hover:bg-primary-container text-white font-semibold"
              >
                Go to MINDLY

                <span className="material-symbols-outlined text-[18px]">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <header className="w-full bg-surface">
        <div className="grid grid-cols-3 items-center px-4 md:px-8 w-full max-w-2xl mx-auto h-20">
          <button
            type="button"
            onClick={handleBack}
            className="justify-self-start inline-flex items-center gap-1.5 text-on-surface-variant hover:text-primary"
          >
            <span className="material-symbols-outlined text-[20px]">
              arrow_back
            </span>

            <span className="text-label-lg">
              Back
            </span>
          </button>

          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-primary-container text-white flex items-center justify-center">
                <span className="material-symbols-outlined text-[15px]">
                  spa
                </span>
              </div>

              <span className="text-title-md font-semibold">
                MINDLY
              </span>
            </div>

            <span className="text-label-md text-on-surface-variant">
              Wellbeing questionnaire
            </span>
          </div>

          <span />
        </div>
      </header>

      <main className="w-full max-w-2xl mx-auto px-4 md:px-6 py-6 md:py-8 flex-1">
        <div className="space-y-6">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="text-label-md">
                Question {currentQuestion + 1} of {questions.length}
              </span>

              <div className="flex items-center gap-1.5">
                {questions.map((_, index) => (
                  <span
                    key={index}
                    className={`rounded-full transition-all ${
                      index === currentQuestion
                        ? "w-2.5 h-2.5 bg-primary"
                        : index < currentQuestion
                        ? "w-2 h-2 bg-primary/50"
                        : "w-2 h-2 bg-outline-variant"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="w-full h-1 bg-surface-container-high rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-300"
                style={{
                  width: `${progressPercentage}%`,
                }}
              />
            </div>
          </div>

          <div>
            <h1 className="text-headline-md font-semibold">
              A few questions about how you've been feeling
            </h1>

            <p className="text-body-md text-on-surface-variant mt-2">
              Your answers help establish a starting point for your personal
              MINDLY experience.
            </p>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 mt-4 bg-surface-container-low border border-surface-variant rounded-xl text-on-surface-variant">
              <span className="material-symbols-outlined text-[18px] text-primary">
                lock
              </span>

              <span className="text-label-md">
                This questionnaire is for self-awareness and monitoring. It
                does not provide a diagnosis.
              </span>
            </div>
          </div>

          <div className="bg-white border border-surface-container-high rounded-2xl p-6 md:p-8 calm-card-shadow space-y-6">
            <div>
              <p className="text-label-md text-on-surface-variant">
                Over the last 2 weeks, how often have you been bothered by
                the following?
              </p>

              <h2 className="text-headline-sm font-semibold mt-1">
                {questions[currentQuestion]}
              </h2>
            </div>

            <fieldset className="space-y-3">
              {options.map((option) => {
                const selected =
                  selectedAnswer === option.score;

                return (
                  <button
                    key={option.score}
                    type="button"
                    onClick={() => selectAnswer(option.score)}
                    className={`w-full flex items-center justify-between p-4 rounded-xl text-left transition-all ${
                      selected
                        ? "border-2 border-primary bg-surface-container-low shadow-sm"
                        : "border border-surface-container-high bg-white hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center ${
                          selected
                            ? "border-2 border-primary bg-primary"
                            : "border border-outline-variant bg-white"
                        }`}
                      >
                        {selected && (
                          <div className="w-2 h-2 rounded-full bg-white" />
                        )}
                      </div>

                      <span
                        className={`text-body-md ${
                          selected
                            ? "text-primary font-semibold"
                            : "text-on-surface"
                        }`}
                      >
                        {option.label}
                      </span>
                    </div>

                    <span
                      className={`text-label-md ${
                        selected
                          ? "text-primary"
                          : "text-outline"
                      }`}
                    >
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </fieldset>

            <p className="text-body-sm text-outline flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">
                info
              </span>

              Take your time. There are no right or wrong answers.
            </p>
          </div>

          {message && (
            <p className="text-body-sm text-error">
              {message}
            </p>
          )}

          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              className="px-5 py-3 rounded-xl text-on-surface-variant hover:bg-surface-container-high"
            >
              Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-white font-semibold disabled:opacity-60"
            >
              {loading
                ? "Saving..."
                : currentQuestion === questions.length - 1
                ? "Complete"
                : "Next"}

              {!loading && (
                <span className="material-symbols-outlined text-[18px]">
                  {currentQuestion === questions.length - 1
                    ? "check"
                    : "arrow_forward"}
                </span>
              )}
            </button>
          </div>
        </div>
      </main>

      <footer className="w-full border-t border-surface-container-high py-6 px-4 mt-10">
        <div className="max-w-2xl mx-auto">
          <p className="text-body-sm text-outline text-center">
            MINDLY is an empathetic self-reflection tool, not a clinical
            diagnostic device.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Questionnaire;