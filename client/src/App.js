
import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./components/home";
import Register from "./components/Register";
import Login from "./components/login";
import MedicineDashboard from "./components/MedicineDashboard";
import EditMedicine from "./components/EditMedicine";

import { checkStatus } from "./services/apiServer";

import "./App.css";

function App() {

    // Check backend connection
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

                <Route path="/register" element={<Register />} />

                <Route path="/login" element={<Login />} />

                <Route path="/dashboard" element={<MedicineDashboard />} />

                <Route
                    path="/editmedicine/:id"
                    element={<EditMedicine />}
                />

                <Route
                    path="*"
                    element={<Navigate to="/" />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;
