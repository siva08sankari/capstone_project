import axios from "axios";

const API = process.env.REACT_APP_API_URL || "http://localhost:5000";

const client = axios.create({
    baseURL: API,
});

client.interceptors.request.use((config) => {
    const token = localStorage.getItem("token");
    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

const toMessage = (error, fallback) =>
    error?.response?.data?.message || error?.message || fallback;

export const getStoredUser = () => {
    try {
        const raw = localStorage.getItem("user");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const isAuthenticated = () => Boolean(localStorage.getItem("token"));

export const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};

const storeAuth = (data) => {
    if (data?.token) localStorage.setItem("token", data.token);
    if (data?.user) localStorage.setItem("user", JSON.stringify(data.user));
    return data;
};

// Check API status
export const checkStatus = async () => {
    const response = await client.get("/");
    return response.data;
};

// 1. Add Medicine
export const addMedicineToDB = async (medicine) => {
    const response = await client.post("/Medicines", medicine);
    return response.data;
};

// 2. Fetch All Medicines
export const fetchAllMedicines = async () => {
    const response = await client.get("/Medicines");
    return response.data;
};

// 3. Fetch Medicine by ID
export const fetchMedicineById = async (id) => {
    const response = await client.get(`/Medicines/${id}`);
    return response.data;
};

// 4. Update Medicine
export const updateMedicineInDB = async (id, medicine) => {
    const response = await client.put(`/Medicines/${id}`, medicine);
    return response.data;
};

// 5. Delete Medicine
export const deleteMedicineFromDB = async (id) => {
    const response = await client.delete(`/Medicines/${id}`);
    return response.data;
};

// 6. Mark Medicine as Taken
export const markMedicineTaken = async (id) => {
    const response = await client.patch(`/Medicines/${id}/taken`);
    return response.data;
};

// 7. Search Medicine
export const searchMedicine = async (name) => {
    const response = await client.get(`/Search/${encodeURIComponent(name)}`);
    return response.data;
};

// 8. Fetch Today's Medicines
export const fetchTodayMedicines = async () => {
    const response = await client.get("/Today");
    return response.data;
};

// 9. Fetch Medicine Status
export const fetchMedicineStatus = async () => {
    const response = await client.get("/status");
    return response.data;
};

// =============================
// USER APIs
// =============================

// 10. Register User
export const registerUserToDB = async (user) => {
    try {
        const response = await client.post("/Users", user);
        return storeAuth(response.data);
    } catch (error) {
        throw new Error(toMessage(error, "Registration failed"));
    }
};

// 11. Login User
export const loginUser = async (user) => {
    try {
        const response = await client.post("/Users/login", user);
        return storeAuth(response.data);
    } catch (error) {
        throw new Error(toMessage(error, "Login failed"));
    }
};

// 12. Fetch All Users (returns current user only on this backend)
export const fetchAllUsers = async () => {
    const response = await client.get("/Users");
    return response.data;
};

// 13. Fetch User by ID
export const fetchUserById = async (id) => {
    const response = await client.get(`/Users/${id}`);
    return response.data;
};

// 14. Update User
export const updateUserInDB = async (id, user) => {
    const response = await client.put(`/Users/${id}`, user);
    return response.data;
};

// 15. Delete User
export const deleteUserFromDB = async (id) => {
    const response = await client.delete(`/Users/${id}`);
    return response.data;
};
