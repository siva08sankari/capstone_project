import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./components/home";
import Register from "./components/Register";
import Login from "./components/login";
import MedicineDashboard from "./components/MedicineDashboard";
import EditMedicine from "./components/EditMedicine";

import { checkStatus, isAuthenticated } from "./services/apiServer";

import "./App.css";

function ProtectedRoute({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  if (isAuthenticated()) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

function App() {
  useEffect(() => {
    const checkBackend = async () => {
      try {
        const data = await checkStatus();
        console.log("Backend Connected:", data);
      } catch (error) {
        console.log("Backend Connection Failed:", error);
      }
    };

    checkBackend();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/register"
          element={
            <PublicOnlyRoute>
              <Register />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/login"
          element={
            <PublicOnlyRoute>
              <Login />
            </PublicOnlyRoute>
          }
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <MedicineDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/editmedicine/:id"
          element={
            <ProtectedRoute>
              <EditMedicine />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
