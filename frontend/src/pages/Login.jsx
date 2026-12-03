import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      setLoading(true);

      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email,
          password,
        }),
      });

      localStorage.setItem("token", data.data.token);

      const user = data.data?.user || data.user || {};

      if (user.onboardingCompleted !== true) {
        navigate("/onboarding");
      } else if (user.questionnaireCompleted !== true) {
        navigate("/questionnaire");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <header className="w-full">
        <div className="flex items-center max-w-container-max mx-auto px-4 md:px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">spa</span>

            <span className="text-headline-md font-semibold text-primary tracking-tight">
              MINDLY
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 md:py-12">
        <div className="w-full max-w-[460px] flex flex-col items-center">
          <div className="w-full bg-white border border-outline-variant/50 rounded-2xl calm-card-shadow p-6 sm:p-8 md:p-10">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-3">
                <span className="material-symbols-outlined text-[26px]">
                  spa
                </span>
              </div>

              <span className="text-headline-sm font-semibold text-primary">
                MINDLY
              </span>

              <p className="text-body-sm text-on-surface-variant mt-1">
                A calm space to reflect and understand yourself.
              </p>
            </div>

            <div className="mb-6 text-center sm:text-left">
              <h1 className="text-headline-md font-semibold">Welcome back</h1>

              <p className="text-body-sm text-on-surface-variant mt-1">
                Take a moment for yourself.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-label-md text-on-surface-variant uppercase tracking-wider mb-1.5">
                  Email address
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="w-full rounded-xl border border-outline-variant/60 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-label-md text-on-surface-variant uppercase tracking-wider">
                    Password
                  </label>

                  <button type="button" className="text-body-sm text-primary">
                    Forgot password?
                  </button>
                </div>

                <div className="relative flex items-center">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    className="w-full rounded-xl border border-outline-variant/60 bg-white px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    placeholder="••••••••"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 p-1 text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              {message && <p className="text-body-sm text-error">{message}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-primary text-white font-semibold hover:bg-primary-container transition disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-outline-variant/40" />
              </div>

              <div className="relative flex justify-center">
                <span className="px-3 bg-white text-on-surface-variant text-label-md">
                  or
                </span>
              </div>
            </div>

            <div className="text-center text-body-sm text-on-surface-variant">
              New to MINDLY?{" "}
              <Link
                to="/register"
                className="text-primary font-semibold hover:text-primary-container"
              >
                Create an account
              </Link>
            </div>
          </div>

          <p className="mt-4 text-center text-body-sm text-outline max-w-sm">
            MINDLY provides AI-assisted wellness reflections for self-awareness.
            It does not diagnose or replace professional care.
          </p>
        </div>
      </main>
    </div>
  );
}

export default Login;
