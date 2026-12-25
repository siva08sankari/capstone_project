import React from "react";
import { useNavigate } from "react-router-dom";
import { isAuthenticated } from "../services/apiServer";

function Home() {
  const navigate = useNavigate();
  const loggedIn = isAuthenticated();

  return (
    <div className="google-home">
      <header className="google-navbar">
        <h2>MediCare</h2>
        <div className="nav-links">
          {loggedIn ? (
            <button className="nav-signup" onClick={() => navigate("/dashboard")}>
              Dashboard
            </button>
          ) : (
            <>
              <button className="nav-login" onClick={() => navigate("/login")}>
                Login
              </button>
              <button className="nav-signup" onClick={() => navigate("/register")}>
                Get Started
              </button>
            </>
          )}
        </div>
      </header>

      <main className="google-main">
        <div className="main-logo" aria-hidden="true">
          <span className="blue">M</span>
          <span className="red">e</span>
          <span className="yellow">d</span>
          <span className="blue">i</span>
          <span className="green">C</span>
          <span className="red">a</span>
          <span className="blue">r</span>
          <span className="green">e</span>
        </div>

        <h1>Medicine Reminder</h1>
        <p>Your personal medicine management assistant</p>

        <div className="medicine-search">
          <span>🔍</span>
          <span>Never miss your medicine time again...</span>
          <span>💊</span>
        </div>

        <div className="home-buttons">
          {loggedIn ? (
            <button onClick={() => navigate("/dashboard")}>Go to Dashboard</button>
          ) : (
            <>
              <button onClick={() => navigate("/login")}>Login</button>
              <button onClick={() => navigate("/register")}>Get Started</button>
            </>
          )}
        </div>

        <div className="home-features">
          <div>
            <span>⏰</span>
            <h3>Daily Reminders</h3>
            <p>Track your medicine timings and see what is due.</p>
          </div>

          <div>
            <span>💊</span>
            <h3>Manage Medicines</h3>
            <p>Add, edit, mark as taken, and delete medicines.</p>
          </div>

          <div>
            <span>🩺</span>
            <h3>Healthy Life</h3>
            <p>Build healthy daily habits with a simple routine.</p>
          </div>
        </div>
      </main>

      <footer className="google-footer">
        Medicine Reminder Application | Take care of your health
      </footer>
    </div>
  );
}

export default Home;
