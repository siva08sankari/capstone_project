
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { loginUser } from "../services/apiServer";

function Login() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();

        try {

            const user = {
                email,
                password
            };

            await loginUser(user);

            alert("Login Successful!");
            navigate("/dashboard");

        } catch (error) {

            console.log(error);
            alert(error.response?.data?.message || "Login Failed!");

        }
    };

    return (
        <div className="container">

            <h2>User Login</h2>

            <form onSubmit={handleLogin}>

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

                <button type="submit">
                    Login
                </button>

            </form>

        </div>
    );
}

export default Login;
