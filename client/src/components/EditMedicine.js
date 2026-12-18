
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EditMedicine() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [medicineName, setMedicineName] = useState("");
    const [dosage, setDosage] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [notes, setNotes] = useState("");
    const [status,setstatus] =useState("");

    // Get medicine details
    useEffect(() => {

        const fetchMedicine = async () => {
            try {
                const response = await fetch(
                    `http://localhost:5000/Medicines/${id}`
                );

                if (!response.ok) {
                    alert("Medicine not found");
                    navigate("/dashboard");
                    return;
                }

                const data = await response.json();

                setMedicineName(data.medicineName || "");
                setDosage(data.dosage || "");
                setDate(data.date ? data.date.slice(0, 10) : "");
                setTime(data.time || "");
                setNotes(data.notes || "");
                setstatus(data.status||"Pending")

            } catch (error) {
                console.log(error);
                alert("Backend connection failed");
            }
        };

        fetchMedicine();

    }, [id, navigate]);

    // Update medicine
    const updateMedicine = async (e) => {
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
            const response = await fetch(
                `http://localhost:5000/Medicines/${id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(medicine)
                }
            );

            if (response.ok) {
                alert("Medicine updated successfully!");
                navigate("/dashboard");
            } else {
                alert("Update failed");
            }

        } catch (error) {
            console.log(error);
            alert("Backend connection failed");
        }
    };

    return (
        <div className="container">

            <h2>✏️ Edit Medicine</h2>

            <form onSubmit={updateMedicine}>

                <input
                    type="text"
                    placeholder="Medicine Name"
                    value={medicineName}
                    onChange={(e) => setMedicineName(e.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Dosage"
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                    required
                />

                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                />

                <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                />

                <input
                    type="text"
                    placeholder="Notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                /> 
                <select value={status} onChange={(e) => setstatus(e.target.value)}>
                  <option>Pending</option>
                  <option>Taken</option>
          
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
