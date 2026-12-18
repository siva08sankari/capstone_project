
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function MedicineDashboard() {

    const navigate = useNavigate();

    const [medicines, setMedicines] = useState([]);

    const [medicineName, setMedicineName] = useState("");
    const [dosage, setDosage] = useState("");
    const [date, setDate] = useState("");
    const [time, setTime] = useState("");
    const [notes, setNotes] = useState("");
    const[status,setstatus] = useState("");


    // Get all medicines
    const fetchMedicines = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/Medicines"
            );

            const data = await response.json();

            if (response.ok) {
                setMedicines(data);
            }

        } catch (error) {
            console.log(error);
            alert("Backend connection failed");
        }
    };

    useEffect(() => {
        fetchMedicines();
    }, []);

    // Clear form
    const clearForm = () => {
        setMedicineName("");
        setDosage("");
        setDate("");
        setTime("");
        setNotes("");
        setstatus("");
    };

    // Add medicine
    const addMedicine = async (e) => {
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
                "http://localhost:5000/Medicines",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(medicine)
                }
            );

            if (response.ok) {
                alert("Medicine added successfully!");
                clearForm();
                fetchMedicines();
            } else {
                alert("Medicine adding failed");
            }

        } catch (error) {
            console.log(error);
            alert("Backend connection failed");
        }
    };

    // Delete medicine
    const deleteMedicine = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this medicine?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            const response = await fetch(
                `http://localhost:5000/Medicines/${id}`,
                {
                    method: "DELETE"
                }
            );

            if (response.ok) {
                alert("Medicine deleted successfully!");
                fetchMedicines();
            } else {
                alert("Delete failed");
            }

        } catch (error) {
            console.log(error);
            alert("Backend connection failed");
        }
    };

    return (
        <div className="dashboard">

            <h2>💊 Medicine Reminder Dashboard</h2>

            <button onClick={() => navigate("/")}>
                Home
            </button>

            <h3>Add New Medicine</h3>

            <form onSubmit={addMedicine}>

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
                    Add Medicine
                </button>

            </form>

            <hr />

            <h3>Medicine List</h3>

            {medicines.length === 0 ? (
                <p>No medicines available</p>
            ) : (

                medicines.map((medicine) => (

                    <div className="medicine-card" key={medicine._id}>

                        <h3>{medicine.medicineName}</h3>

                        <p>Dosage: {medicine.dosage}</p>

                        <p>Date: {medicine.date ? medicine.date.slice(0, 10) : ""}</p>

                        <p>Time: {medicine.time}</p>

                        <p>Notes: {medicine.notes}</p>

                        <p>Status: {medicine.status}</p>

                        <button
                            onClick={() => navigate(`/editmedicine/${medicine._id}`)}
                        >
                            Edit
                        </button>

                        <button
                            className="delete-btn"
                            onClick={() => deleteMedicine(medicine._id)}
                        >
                            Delete
                        </button>

                    </div>

                ))

            )}

        </div>
    );
}

export default MedicineDashboard;
