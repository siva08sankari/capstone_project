
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import { registerUserToDB } from "../services/apiServer";

function Register() {

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();

        const user = {
            name,
            email,
            password
        };

        try {
            await registerUserToDB(user);

            alert("Registration Successful!");
            navigate("/login");

        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Registration Failed!"
            );
        }
    };

    return (
        <div className="container">

            <h2>User Registration</h2>

            <form onSubmit={handleRegister}>

                <input
                    type="text"
                    placeholder="Enter Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />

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
                    Register
                </button>

            </form>

            <p>
                Already have an account?
                <button onClick={() => navigate("/login")}>
                    Login
                </button>
            </p>

        </div>
    );
}

export default Register;
