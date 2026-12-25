import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { fetchMedicineById, updateMedicineInDB } from "../services/apiServer";

function EditMedicine() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [medicineName, setMedicineName] = useState("");
  const [dosage, setDosage] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState("Pending");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchMedicine = async () => {
      try {
        const data = await fetchMedicineById(id);
        setMedicineName(data.medicineName || "");
        setDosage(data.dosage || "");
        setDate(data.date ? String(data.date).slice(0, 10) : "");
        setTime(data.time || "");
        setNotes(data.notes || "");
        setStatus(data.status || "Pending");
      } catch (err) {
        setError(err?.response?.data?.message || "Medicine not found");
      } finally {
        setLoading(false);
      }
    };

    fetchMedicine();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const medicine = { medicineName, dosage, date, time, notes, status };

    try {
      await updateMedicineInDB(id, medicine);
      navigate("/dashboard");
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-medicine-container">
        <p>Loading medicine...</p>
      </div>
    );
  }

  return (
    <div className="edit-medicine-container">
      <h2>Edit Medicine</h2>

      <form onSubmit={handleUpdate}>
        <label htmlFor="medicineName">Medicine name</label>
        <input
          id="medicineName"
          type="text"
          placeholder="Medicine name"
          value={medicineName}
          onChange={(e) => setMedicineName(e.target.value)}
          required
        />

        <label htmlFor="dosage">Dosage</label>
        <input
          id="dosage"
          type="text"
          placeholder="Dosage"
          value={dosage}
          onChange={(e) => setDosage(e.target.value)}
          required
        />

        <label htmlFor="date">Date</label>
        <input
          id="date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
        />

        <label htmlFor="time">Time</label>
        <input
          id="time"
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
        />

        <label htmlFor="notes">Notes</label>
        <input
          id="notes"
          type="text"
          placeholder="Notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <label htmlFor="status">Status</label>
        <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Pending">Pending</option>
          <option value="Taken">Taken</option>
        </select>

        {error && <p style={{ color: "#C03952", marginTop: "12px" }}>{error}</p>}

        <button type="submit" disabled={saving}>
          {saving ? "Updating..." : "Update Medicine"}
        </button>
      </form>

      <button type="button" className="edit-btn" onClick={() => navigate("/dashboard")}>
        Back to Dashboard
      </button>
    </div>
  );
}

export default EditMedicine;
