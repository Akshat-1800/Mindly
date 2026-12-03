import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import AppLayout from "../components/AppLayout";
import { apiRequest } from "../services/api";

function Toggle({
  checked,
  onChange,
  disabled = false,
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative w-11 h-6 rounded-full transition-colors ${
        checked
          ? "bg-primary"
          : "bg-surface-container-highest"
      } ${
        disabled
          ? "opacity-50 cursor-not-allowed"
          : ""
      }`}
    >
      <span
        className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm transition-all ${
          checked
            ? "left-6"
            : "left-1"
        }`}
      />
    </button>
  );
}

function Settings() {
  const navigate = useNavigate();
  const { currentUser } = useOutletContext();

  const [settings, setSettings] =
    useState({
      theme: "system",
      notifications: true,
      journalReminders: true,
      aiPersonalization: true,
    });

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);

        const settingsData = await apiRequest("/settings");

        const realSettings =
          settingsData.settings ||
          settingsData;

        setSettings((current) => ({
          ...current,
          ...realSettings,
        }));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  async function saveSettings(next) {
    try {
      setSaving(true);
      setError("");
      setMessage("");

      setSettings(next);

      const data =
        await apiRequest("/settings", {
          method: "PUT",
          body: JSON.stringify(next),
        });

      const saved =
        data.settings || data;

      setSettings((current) => ({
        ...current,
        ...saved,
      }));

      setMessage("Settings saved.");

      setTimeout(() => {
        setMessage("");
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function updateSetting(key, value) {
    const next = {
      ...settings,
      [key]: value,
    };

    saveSettings(next);
  }

  const name =
    currentUser?.preferredName ||
    currentUser?.name ||
    "User";

  const initial =
    name.charAt(0).toUpperCase();

  return (
    <AppLayout>
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-surface-container">
        <div className="flex justify-between items-center w-full px-8 py-4 max-w-container-max mx-auto">
          <span className="text-label-lg text-on-surface-variant">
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

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center font-semibold">
              {initial}
            </div>

            <span className="text-label-lg">
              {name}
            </span>
          </div>
        </div>
      </header>

      <main className="w-full max-w-3xl mx-auto px-6 py-8 pb-16">
        <section className="mb-8">
          <h1 className="text-headline-lg font-bold">
            Settings
          </h1>

          <p className="text-body-md text-on-surface-variant mt-1">
            Manage how MINDLY works for
            you.
          </p>
        </section>

        {loading && (
          <p className="text-center py-20 text-on-surface-variant">
            Loading settings...
          </p>
        )}

        {!loading && (
          <div className="flex flex-col gap-6">
            {error && (
              <div className="p-4 rounded-xl bg-error-container text-on-error-container">
                {error}
              </div>
            )}

            {message && (
              <div className="p-4 rounded-xl bg-primary-fixed text-on-primary-fixed">
                {message}
              </div>
            )}

            {/* Account */}
            <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 p-6 calm-card-shadow">
              <div className="flex items-center gap-2.5 mb-5">
                <span className="material-symbols-outlined text-primary">
                  manage_accounts
                </span>

                <h2 className="text-title-md">
                  Account
                </h2>
              </div>

              <div className="flex flex-col divide-y divide-outline-variant/40">
                <div className="pb-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-label-lg">
                      Your profile
                    </p>

                    <p className="text-body-sm text-on-surface-variant">
                      Manage your personal
                      information and preferences.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate("/profile")
                    }
                    className="px-4 py-2 rounded-full bg-surface-container-low hover:bg-surface-container text-primary text-label-md font-semibold"
                  >
                    Open profile
                  </button>
                </div>

                <div className="pt-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-label-lg">
                      Email address
                    </p>

                    <p className="text-body-sm text-on-surface-variant">
                      Your account email.
                    </p>
                  </div>

                  <span className="text-body-sm bg-surface-container-low px-3 py-2 rounded-xl">
                    {currentUser?.email || "—"}
                  </span>
                </div>
              </div>
            </section>

            {/* Notifications */}
            <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 p-6 calm-card-shadow">
              <div className="flex items-center gap-2.5 mb-5">
                <span className="material-symbols-outlined text-primary">
                  notifications
                </span>

                <h2 className="text-title-md">
                  Notifications
                </h2>
              </div>

              <div className="space-y-5">
                <div className="flex justify-between gap-5">
                  <div>
                    <p className="text-label-lg">
                      Notifications
                    </p>

                    <p className="text-body-sm text-on-surface-variant">
                      Allow general MINDLY
                      notifications.
                    </p>
                  </div>

                  <Toggle
                    checked={
                      settings.notifications
                    }
                    disabled={saving}
                    onChange={(value) =>
                      updateSetting(
                        "notifications",
                        value
                      )
                    }
                  />
                </div>

                <div className="border-t border-outline-variant/40 pt-5 flex justify-between gap-5">
                  <div>
                    <p className="text-label-lg">
                      Journal reminders
                    </p>

                    <p className="text-body-sm text-on-surface-variant">
                      Keep gentle journal reminder
                      preferences enabled.
                    </p>
                  </div>

                  <Toggle
                    checked={
                      settings.journalReminders
                    }
                    disabled={saving}
                    onChange={(value) =>
                      updateSetting(
                        "journalReminders",
                        value
                      )
                    }
                  />
                </div>
              </div>
            </section>

            {/* Appearance */}
            <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 p-6 calm-card-shadow">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary">
                  palette
                </span>

                <h2 className="text-title-md">
                  Appearance
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-5">
                <div>
                  <p className="text-label-lg">
                    Theme
                  </p>

                  <p className="text-body-sm text-on-surface-variant">
                    Choose your preferred visual
                    appearance.
                  </p>
                </div>

                <div className="inline-flex p-1 rounded-full bg-surface-container-low border border-outline-variant/60 self-start">
                  {[
                    [
                      "system",
                      "desktop_windows",
                      "System",
                    ],
                    [
                      "light",
                      "light_mode",
                      "Light",
                    ],
                    [
                      "dark",
                      "dark_mode",
                      "Dark",
                    ],
                  ].map(
                    ([
                      value,
                      icon,
                      label,
                    ]) => {
                      const active =
                        settings.theme === value;

                      return (
                        <button
                          key={value}
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            updateSetting(
                              "theme",
                              value
                            )
                          }
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-label-md transition-all ${
                            active
                              ? "bg-surface-container-lowest text-primary font-semibold shadow-sm border border-outline-variant/50"
                              : "text-on-surface-variant"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            {icon}
                          </span>

                          {label}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <p className="text-label-md text-outline mt-4">
                Theme preference is stored now.
                Full dark-mode styling can be
                applied during final UI polish.
              </p>
            </section>

            {/* Personalization */}
            <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 p-6 calm-card-shadow">
              <div className="flex items-center justify-between gap-5">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="material-symbols-outlined text-primary">
                      auto_awesome
                    </span>

                    <h2 className="text-title-md">
                      Personalized reflections
                    </h2>
                  </div>

                  <p className="text-body-sm text-on-surface-variant mt-2">
                    Allow MINDLY to use your
                    personal context when producing
                    reflections and conversations.
                  </p>
                </div>

                <Toggle
                  checked={
                    settings.aiPersonalization
                  }
                  disabled={saving}
                  onChange={(value) =>
                    updateSetting(
                      "aiPersonalization",
                      value
                    )
                  }
                />
              </div>
            </section>

            {/* Privacy */}
            <section className="bg-surface-container-lowest rounded-2xl border border-outline-variant/70 p-6 calm-card-shadow">
              <div className="flex items-center gap-2.5 mb-1">
                <span className="material-symbols-outlined text-primary">
                  verified_user
                </span>

                <h2 className="text-title-md">
                  Privacy
                </h2>
              </div>

              <p className="text-body-sm text-on-surface-variant mb-4">
                Review how MINDLY should be used
                and how your personal context fits
                into the experience.
              </p>

              <button
                type="button"
                onClick={() =>
                  navigate("/help")
                }
                className="w-full flex items-center justify-between py-3.5 px-3 rounded-xl hover:bg-surface-container-low transition-colors"
              >
                <div className="text-left">
                  <p className="text-label-lg">
                    Help & Safety
                  </p>

                  <p className="text-body-sm text-on-surface-variant">
                    Review guidance for using
                    MINDLY safely.
                  </p>
                </div>

                <span className="material-symbols-outlined">
                  chevron_right
                </span>
              </button>
            </section>

            <footer className="text-center text-body-sm text-outline mt-6">
              MINDLY provides wellness
              reflections for self-awareness. It
              does not diagnose or replace
              professional care.
            </footer>
          </div>
        )}
      </main>
    </AppLayout>
  );
}

export default Settings;