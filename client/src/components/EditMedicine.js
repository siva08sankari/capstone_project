
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
    fetchMedicineById,
    updateMedicineInDB
} from "../services/apiServer";

function EditMedicine() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [medicineName, setMedicineName] = useState("");
    const [dosage, setDosage] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [notes, setNotes] = useState("");
    const [status, setStatus] = useState("Pending");

    // Get medicine details
    useEffect(() => {

        const fetchMedicine = async () => {
            try {
                const data = await fetchMedicineById(id);

                setMedicineName(data.medicineName || "");
                setDosage(data.dosage || "");
                setDate(data.date ? data.date.slice(0, 10) : "");
                setTime(data.time || "");
                setNotes(data.notes || "");
                setStatus(data.status || "Pending");

            } catch (error) {
                console.log(error);
                alert("Medicine not found");
                navigate("/dashboard");
            }
        };

        fetchMedicine();

    }, [id, navigate]);

    // Update medicine
    const handleUpdate = async (e) => {
        e.preventDefault();

        const medicine = {
            medicineName,
            dosage,
            date,
            time,
            notes,
            status
        };

        try {
            await updateMedicineInDB(id, medicine);

            alert("Medicine updated successfully!");
            navigate("/dashboard");

        } catch (error) {
            console.log(error);
            alert("Update failed");
        }
    };

    return (
        <div className="container">

            <h2>✏️ Edit Medicine</h2>

            <form onSubmit={handleUpdate}>

                <label>Medicine Name</label>
                <input
                    type="text"
                    placeholder="Medicine Name"
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    required
                />

                <label>Dosage</label>
                <input
                    type="text"
                    placeholder="Dosage"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    required
                />

                <label>Date</label>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                />

                <label>Time</label>
                <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                />

                <label>Notes</label>
                <input
                    type="text"
                    placeholder="Notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />

                <label>Status</label>
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                >
                    <option value="Pending">Pending</option>
                    <option value="Taken">Taken</option>
                </select>

                <button type="submit">
                    Update Medicine
                </button>

            </form>

            <button onClick={() => navigate("/dashboard")}>
                Back to Dashboard
            </button>

        </div>
    );
}

export default EditMedicine;
