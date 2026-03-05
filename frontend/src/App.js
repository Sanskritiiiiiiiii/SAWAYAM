import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import axios from "axios";
import "leaflet/dist/leaflet.css";

import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import WorkerDashboard from "./pages/WorkerDashboard";
import EmployerDashboard from "./pages/EmployerDashboard";
import BrowseJobs from "./pages/BrowseJobs";
import JobDetails from "./pages/JobDetails";
import Compliance from "./pages/Compliance";
import SOSPage from "./pages/SOSPage";
import ImpactPage from "./pages/ImpactPage";
import PostJob from "./pages/PostJob";
import GovernmentSchemes from "./pages/GovernmentSchemes";
import AdminDashboard from "./pages/AdminDashboard";
import Onboarding from "./pages/Onboarding";

export const API = "http://localhost:8000/api";

axios.defaults.baseURL = API;

axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("swayam_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const UserContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [onboardingStep, setOnboardingStep] = useState(null);

  /* -----------------------------
     Load user on refresh
  ----------------------------- */

  useEffect(() => {
    const savedUser = localStorage.getItem("swayam_user");

    if (!savedUser || savedUser === "undefined") return;

    try {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);

      axios
        .get("/onboarding/status", {
          params: { email: parsedUser.email },
        })
        .then((res) => {
          const step = res.data?.onboarding_step ?? 1;
          setOnboardingStep(step);
        })
        .catch(() => {
          setOnboardingStep(5);
        });

    } catch {
      localStorage.removeItem("swayam_user");
    }
  }, []);

  /* -----------------------------
     Login
  ----------------------------- */

  const login = async (userData) => {
    setUser(userData);
    localStorage.setItem("swayam_user", JSON.stringify(userData));

    try {
      const res = await axios.get("/onboarding/status", {
        params: { email: userData.email },
      });

      const step = res.data?.onboarding_step ?? 1;
      setOnboardingStep(step);

    } catch {
      setOnboardingStep(1);
    }
  };

  /* -----------------------------
     Logout
  ----------------------------- */

  const logout = () => {
    setUser(null);
    setOnboardingStep(null);

    localStorage.removeItem("swayam_user");
    localStorage.removeItem("swayam_token");
  };

  /* -----------------------------
     Onboarding Guard
  ----------------------------- */

  const requireOnboardingComplete = (component) => {

    if (onboardingStep === null) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          Loading...
        </div>
      );
    }

    if (onboardingStep < 5) {
      return <Navigate to="/onboarding" replace />;
    }

    return component;
  };

  /* -----------------------------
     App
  ----------------------------- */

  return (
    <UserContext.Provider
      value={{
        user,
        login,
        logout,
        onboardingStep,
        setOnboardingStep,
      }}
    >

      <BrowserRouter>

        <Routes>

          {/* Landing */}
          <Route path="/" element={<LandingPage />} />

          {/* Login */}
          <Route path="/login" element={<LoginPage />} />

          {/* Public Pages */}
          <Route path="/about" element={<ImpactPage />} />
          <Route path="/schemes" element={<GovernmentSchemes />} />

          {/* Onboarding */}
          <Route
            path="/onboarding"
            element={
              user ? <Onboarding /> : <Navigate to="/login" />
            }
          />

          {/* Worker */}
          <Route
            path="/worker/dashboard"
            element={
              user?.role === "worker"
                ? requireOnboardingComplete(<WorkerDashboard />)
                : <Navigate to="/login" />
            }
          />

          <Route
            path="/worker/jobs"
            element={
              user?.role === "worker"
                ? requireOnboardingComplete(<BrowseJobs />)
                : <Navigate to="/login" />
            }
          />

          <Route
            path="/worker/jobs/:id"
            element={
              user?.role === "worker"
                ? requireOnboardingComplete(<JobDetails />)
                : <Navigate to="/login" />
            }
          />

          <Route
            path="/worker/safety"
            element={
              user?.role === "worker"
                ? requireOnboardingComplete(<Compliance />)
                : <Navigate to="/login" />
            }
          />

          <Route
            path="/worker/sos"
            element={
              user?.role === "worker"
                ? requireOnboardingComplete(<SOSPage />)
                : <Navigate to="/login" />
            }
          />

          {/* Employer */}
          <Route
            path="/employer/dashboard"
            element={
              user?.role === "employer"
                ? requireOnboardingComplete(<EmployerDashboard />)
                : <Navigate to="/login" />
            }
          />

          <Route
            path="/employer/post-job"
            element={
              user?.role === "employer"
                ? requireOnboardingComplete(<PostJob />)
                : <Navigate to="/login" />
            }
          />

          {/* Admin */}
          <Route
            path="/admin/dashboard"
            element={
              user?.role === "admin"
                ? requireOnboardingComplete(<AdminDashboard />)
                : <Navigate to="/login" />
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />

        </Routes>

      </BrowserRouter>

    </UserContext.Provider>
  );
}

export default App;