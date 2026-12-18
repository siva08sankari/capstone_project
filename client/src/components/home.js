import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {

    const navigate = useNavigate();

    return (
        <div className="home">

            {/* Main Section */}
            <main className="main">

                <div className="main-logo">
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

                <p>
                    Your Personal Medicine Management Assistant
                </p>

                {/* Search Style Box */}
                <div className="medicine-search">
                    <span>🔍</span>
                    <span>Never miss your medicine time again...</span>
                    <span>💊</span>
                </div>

                {/* Buttons */}
                <div className="home-buttons">

                    <button onClick={() => navigate("/login")}>
                        Login
                    </button>

                    <button onClick={() => navigate("/register")}>
                        Get Started
                    </button>

                </div>

                {/* Features */}
                <div className="home-features">

                    <div>
                        <span>⏰</span>
                        <h3>Daily Reminders</h3>
                        <p>Track your medicine timings.</p>
                    </div>

                    <div>
                        <span>💊</span>
                        <h3>Manage Medicines</h3>
                        <p>Add, edit and delete medicines.</p>
                    </div>

                    <div>
                        <span>❤️</span>
                        <h3>Healthy Life</h3>
                        <p>Build healthy daily habits.</p>
                    </div>

                </div>

            </main>

            {/* Footer */}
            <footer className="footer">
                Medicine Reminder Application | Take Care of Your Health ❤️
            </footer>

        </div>
    );
}

export default Home;
