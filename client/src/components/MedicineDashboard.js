import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  addMedicineToDB,
  deleteMedicineFromDB,
  fetchMedicineStatus,
  getStoredUser,
  logoutUser,
  markMedicineTaken,
} from "../services/apiServer";

const emptyForm = {
  medicineName: "",
  dosage: "",
  date: "",
  time: "",
  notes: "",
  status: "Pending",
};

function MedicineDashboard() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");

  const loadMedicines = useCallback(async () => {
    try {
      setError("");
      const data = await fetchMedicineStatus();
      setMedicines(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err?.response?.data?.message || err.message || "Failed to load medicines";
      setError(message);
      if (err?.response?.status === 401) {
        logoutUser();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadMedicines();
  }, [loadMedicines]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddMedicine = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await addMedicineToDB(form);
      setForm(emptyForm);
      await loadMedicines();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to add medicine");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this medicine?")) return;
    try {
      await deleteMedicineFromDB(id);
      setMedicines((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Delete failed");
    }
  };

  const handleMarkTaken = async (id) => {
    try {
      await markMedicineTaken(id);
      await loadMedicines();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to update status");
    }
  };

  const handleLogout = () => {
    logoutUser();
    navigate("/login");
  };

  const filteredMedicines = useMemo(() => {
    const q = query.trim().toLowerCase();
    return medicines.filter((m) => {
      const matchesQuery =
        !q ||
        m.medicineName?.toLowerCase().includes(q) ||
        m.dosage?.toLowerCase().includes(q) ||
        m.notes?.toLowerCase().includes(q);
      const matchesFilter = filter === "All" || m.reminderStatus === filter || m.status === filter;
      return matchesQuery && matchesFilter;
    });
  }, [medicines, query, filter]);

  const counts = useMemo(() => {
    return medicines.reduce(
      (acc, m) => {
        acc.total += 1;
        const key = (m.reminderStatus || m.status || "Pending").toLowerCase();
        if (key === "taken") acc.taken += 1;
        else if (key === "missed") acc.missed += 1;
        else if (key === "due now") acc.due += 1;
        else acc.upcoming += 1;
        return acc;
      },
      { total: 0, taken: 0, missed: 0, due: 0, upcoming: 0 }
    );
  }, [medicines]);

  const formatDate = (value) => {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleDateString();
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Medicine Dashboard</h1>
          <p>
            {user?.name ? `Welcome, ${user.name}. ` : ""}
            Track your medicines and stay on schedule.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button onClick={() => navigate("/")}>Home</button>
          <button className="delete-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="medicine-list" style={{ marginTop: "20px" }}>
        <h2>Overview</h2>
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <span className="status-badge">Total: {counts.total}</span>
          <span className="status-badge pending">Upcoming: {counts.upcoming}</span>
          <span className="status-badge pending">Due now: {counts.due}</span>
          <span className="status-badge taken">Taken: {counts.taken}</span>
          <span className="status-badge" style={{ background: "#FCE8EC", color: "#C03952" }}>
            Missed: {counts.missed}
          </span>
        </div>
      </div>

      <div className="medicine-form">
        <h2>Add New Medicine</h2>
        <form onSubmit={handleAddMedicine}>
          <label htmlFor="medicineName">Medicine name</label>
          <input
            id="medicineName"
            name="medicineName"
            type="text"
            placeholder="e.g. Paracetamol"
            value={form.medicineName}
            onChange={handleChange}
            required
          />

          <label htmlFor="dosage">Dosage</label>
          <input
            id="dosage"
            name="dosage"
            type="text"
            placeholder="e.g. 1 tablet"
            value={form.dosage}
            onChange={handleChange}
            required
          />

          <label htmlFor="date">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          <label htmlFor="time">Time</label>
          <input
            id="time"
            name="time"
            type="time"
            value={form.time}
            onChange={handleChange}
            required
          />

          <label htmlFor="notes">Notes (optional)</label>
          <input
            id="notes"
            name="notes"
            type="text"
            placeholder="Before/after food, etc."
            value={form.notes}
            onChange={handleChange}
          />

          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={form.status} onChange={handleChange}>
            <option value="Pending">Pending</option>
            <option value="Taken">Taken</option>
          </select>

          {error && <p style={{ color: "#C03952", marginTop: "12px" }}>{error}</p>}

          <button type="submit" disabled={saving}>
            {saving ? "Adding..." : "Add Medicine"}
          </button>
        </form>
      </div>

      <div className="medicine-list">
        <h2>Your Medicines</h2>

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "16px" }}>
          <input
            type="text"
            placeholder="Search by name, dosage, or notes..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: "1 1 240px", marginTop: 0 }}
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ width: "220px", marginTop: 0 }}
          >
            <option value="All">All</option>
            <option value="Upcoming">Upcoming</option>
            <option value="Due Now">Due now</option>
            <option value="Missed">Missed</option>
            <option value="Taken">Taken</option>
            <option value="Pending">Pending</option>
          </select>
          <button type="button" onClick={loadMedicines} style={{ marginTop: 0 }}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p>Loading medicines...</p>
        ) : filteredMedicines.length === 0 ? (
          <p>No medicines found. Add one above to get started.</p>
        ) : (
          filteredMedicines.map((medicine) => {
            const badgeClass =
              medicine.reminderStatus === "Taken" || medicine.status === "Taken"
                ? "taken"
                : "pending";
            return (
              <div className="medicine-card" key={medicine._id}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", flexWrap: "wrap" }}>
                  <h3 style={{ margin: 0 }}>{medicine.medicineName}</h3>
                  <span className={`status-badge ${badgeClass}`}>
                    {medicine.reminderStatus || medicine.status}
                  </span>
                </div>

                <p><strong>Dosage:</strong> {medicine.dosage}</p>
                <p><strong>Date:</strong> {formatDate(medicine.date)}</p>
                <p><strong>Time:</strong> {medicine.time}</p>
                <p><strong>Notes:</strong> {medicine.notes || "-"}</p>
                <p><strong>Status:</strong> {medicine.status}</p>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {medicine.status !== "Taken" && (
                    <button className="taken-btn" onClick={() => handleMarkTaken(medicine._id)}>
                      Mark as taken
                    </button>
                  )}
                  <button className="edit-btn" onClick={() => navigate(`/editmedicine/${medicine._id}`)}>
                    Edit
                  </button>
                  <button className="delete-btn" onClick={() => handleDelete(medicine._id)}>
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default MedicineDashboard;
