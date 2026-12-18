import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const loginUser = async (e) => {
        e.preventDefault();

        try {
            const response = await fetch("http://localhost:5000/Users/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (response.ok) {
                alert("Login Successful!");
                navigate("/dashboard");
            } else {
                alert(data.message);
            }

        } catch (error) {
            alert("Backend connection failed!");
        }
    };

    return (
        <div className="container">
            <h2>User Login</h2>

            <form onSubmit={loginUser}>

                <input
                    type="email"
                    placeholder="Enter Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <button type="submit">Login</button>

            </form>
        </div>
    );
}

export default Login;
