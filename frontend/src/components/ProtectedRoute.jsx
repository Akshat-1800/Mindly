import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { apiRequest } from "../services/api";

function ProtectedRoute() {
  const token = localStorage.getItem("token");
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    if (!token) {
      return () => {
        active = false;
      };
    }

    async function loadCurrentUser() {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/auth/me");

        if (active) {
          setCurrentUser(data.data?.user || data.user || data);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCurrentUser();

    return () => {
      active = false;
    };
  }, [token, retryKey]);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-on-surface-variant">
        Loading your account...
      </div>
    );
  }

  if (error || !currentUser) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-on-surface-variant">
        <p>{error || "We couldn't load your account."}</p>
        <button
          type="button"
          onClick={() => setRetryKey((current) => current + 1)}
          className="px-4 py-2 rounded-full bg-primary text-on-primary"
        >
          Try again
        </button>
      </div>
    );
  }

  const onboardingCompleted = currentUser.onboardingCompleted === true;
  const questionnaireCompleted = currentUser.questionnaireCompleted === true;
  const isOnboardingRoute = location.pathname === "/onboarding";
  const isQuestionnaireRoute = location.pathname === "/questionnaire";

  if (!onboardingCompleted && !isOnboardingRoute) {
    return <Navigate to="/onboarding" replace />;
  }

  if (
    onboardingCompleted &&
    !questionnaireCompleted &&
    !isOnboardingRoute &&
    !isQuestionnaireRoute
  ) {
    return <Navigate to="/questionnaire" replace />;
  }

  if (
    onboardingCompleted &&
    questionnaireCompleted &&
    isOnboardingRoute
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <Outlet
      context={{
        currentUser,
        updateCurrentUser: setCurrentUser,
      }}
    />
  );
}

export default ProtectedRoute;