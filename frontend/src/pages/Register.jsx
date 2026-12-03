import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../services/api";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (formData.password !== formData.confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          age: Number(formData.age),
        }),
      });

      localStorage.setItem("token", data.data.token);

      navigate("/onboarding");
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
            <span
              className="material-symbols-outlined text-primary text-[22px]"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              spa
            </span>

            <span className="text-headline-md font-semibold text-primary tracking-tight">
              MINDLY
            </span>
          </div>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center px-4 py-8 md:py-12">
        <div className="w-full max-w-[470px]">
          <div className="bg-surface-container-lowest calm-card-shadow rounded-[24px] border border-outline-variant/40 p-6 sm:p-9 md:p-10">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-surface-container-low flex items-center justify-center mb-3 text-primary shadow-sm border border-outline-variant/30">
                <span
                  className="material-symbols-outlined text-[24px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  spa
                </span>
              </div>

              <span className="text-label-md text-primary font-semibold tracking-wider uppercase mb-1">
                MINDLY
              </span>

              <p className="text-body-sm text-on-surface-variant max-w-xs">
                A calm space to reflect and understand yourself.
              </p>
            </div>

            <div className="mb-6 text-center sm:text-left">
              <h1 className="text-headline-md font-semibold">
                Create your MINDLY account
              </h1>

              <p className="text-body-sm text-on-surface-variant mt-1">
                A personal space for reflection, patterns, and wellbeing.
              </p>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div>
                <label className="block text-label-lg font-semibold mb-1.5">
                  Name or nickname
                </label>

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-outline-variant/60 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                  placeholder="What should we call you?"
                />
              </div>

              <div>
                <label className="block text-label-lg font-semibold mb-1.5">
                  Email address
                </label>

                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-outline-variant/60 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className="block text-label-lg font-semibold mb-1.5">
                  Password
                </label>

                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full bg-white border border-outline-variant/60 rounded-xl pl-3.5 pr-10 py-2.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                    placeholder="Create a password"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined">
                      {showPassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-label-lg font-semibold mb-1.5">
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    className="w-full bg-white border border-outline-variant/60 rounded-xl pl-3.5 pr-10 py-2.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                    placeholder="Confirm your password"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-primary"
                  >
                    <span className="material-symbols-outlined">
                      {showConfirmPassword
                        ? "visibility_off"
                        : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-label-lg font-semibold">
                  Age
                </label>

                <p className="text-body-sm text-on-surface-variant mb-1.5">
                  This helps personalize your MINDLY experience.
                </p>

                <input
                  name="age"
                  type="number"
                  min="13"
                  max="120"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  className="w-full bg-white border border-outline-variant/60 rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10"
                  placeholder="Enter your age"
                />
              </div>

              {message && (
                <p className="text-body-sm text-error">
                  {message}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-xl bg-primary text-white font-semibold hover:bg-primary-container transition flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create account"}

                {!loading && (
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_forward
                  </span>
                )}
              </button>

              <p className="text-center text-body-sm text-on-surface-variant">
                By creating an account, you agree to use MINDLY as a wellness
                and self-awareness tool.
              </p>

              <div className="pt-3 text-center border-t border-outline-variant/30">
                <p className="text-body-md text-on-surface-variant">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="text-primary font-semibold hover:underline"
                  >
                    Sign in
                  </Link>
                </p>
              </div>
            </form>
          </div>

          <p className="mt-6 text-center text-body-sm text-on-surface-variant">
            MINDLY provides AI-assisted wellness reflections for self-awareness.
            It does not diagnose or replace professional care.
          </p>
        </div>
      </main>
    </div>
  );
}

export default Register;