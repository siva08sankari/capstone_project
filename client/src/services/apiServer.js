
import axios from "axios";

const API = "http://localhost:5000";

// Check API status
export const checkStatus = async () => {
    const response = await axios.get(API);
    return response.data;
};

// 1. Add Medicine
export const addMedicineToDB = async (medicine) => {
    const response = await axios.post(`${API}/Medicines`, medicine);
    return response.data;
};

// 2. Fetch All Medicines
export const fetchAllMedicines = async () => {
    const response = await axios.get(`${API}/Medicines`);
    return response.data;
};

// 3. Fetch Medicine by ID
export const fetchMedicineById = async (id) => {
    const response = await axios.get(`${API}/Medicines/${id}`);
    return response.data;
};

// 4. Update Medicine
export const updateMedicineInDB = async (id, medicine) => {
    const response = await axios.put(`${API}/Medicines/${id}`, medicine);
    return response.data;
};

// 5. Delete Medicine
export const deleteMedicineFromDB = async (id) => {
    const response = await axios.delete(`${API}/Medicines/${id}`);
    return response.data;
};

// 6. Mark Medicine as Taken
export const markMedicineTaken = async (id) => {
    const response = await axios.patch(`${API}/Medicines/${id}/taken`);
    return response.data;
};

// 7. Search Medicine
export const searchMedicine = async (name) => {
    const response = await axios.get(
        `${API}/Search/${encodeURIComponent(name)}`
    );
    return response.data;
};

// 8. Fetch Today's Medicines
export const fetchTodayMedicines = async () => {
    const response = await axios.get(`${API}/Today`);
    return response.data;
};

// 9. Fetch Medicine Status
export const fetchMedicineStatus = async () => {
    const response = await axios.get(`${API}/status`);
    return response.data;
};

// =============================
// USER APIs
// =============================

// 10. Register User
export const registerUserToDB = async (user) => {
    const response = await axios.post(`${API}/Users`, user);
    return response.data;
};

// 11. Login User
export const loginUser = async (user) => {
    const response = await axios.post(`${API}/Users/login`, user);
    return response.data;
};

// 12. Fetch All Users
export const fetchAllUsers = async () => {
    const response = await axios.get(`${API}/Users`);
    return response.data;
};

// 13. Fetch User by ID
export const fetchUserById = async (id) => {
    const response = await axios.get(`${API}/Users/${id}`);
    return response.data;
};

// 14. Update User
export const updateUserInDB = async (id, user) => {
    const response = await axios.put(`${API}/Users/${id}`, user);
    return response.data;
};

// 15. Delete User
export const deleteUserFromDB = async (id) => {
    const response = await axios.delete(`${API}/Users/${id}`);
    return response.data;
};
