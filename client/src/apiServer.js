
const BASE_URL = "http://localhost:5000";

// 1. Check API response
async function checkResponse(response) {
    if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Something went wrong");
    }

    const contentType = response.headers.get("content-type");

    if (contentType && contentType.includes("application/json")) {
        return response.json();
    }

    return response.text();
}

// 2. Add Medicine
export async function addMedicine(data) {
    const response = await fetch(`${BASE_URL}/Medicines`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    return checkResponse(response);
}

// 3. Fetch All Medicines
export async function fetchAllMedicines() {
    const response = await fetch(`${BASE_URL}/Medicines`);
    return checkResponse(response);
}

// 4. Fetch Medicine by ID
export async function fetchMedicineById(id) {
    const response = await fetch(`${BASE_URL}/Medicines/${id}`);
    return checkResponse(response);
}

// 5. Update Medicine
export async function updateMedicine(id, data) {
    const response = await fetch(`${BASE_URL}/Medicines/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    return checkResponse(response);
}

// 6. Delete Medicine
export async function deleteMedicine(id) {
    const response = await fetch(`${BASE_URL}/Medicines/${id}`, {
        method: "DELETE"
    });

    return checkResponse(response);
}

// 7. Mark Medicine as Taken
export async function markMedicineTaken(id) {
    const response = await fetch(`${BASE_URL}/Medicines/${id}/taken`, {
        method: "PATCH"
    });

    return checkResponse(response);
}

// 8. Search Medicine
export async function searchMedicine(name) {
    const response = await fetch(
        `${BASE_URL}/Search/${encodeURIComponent(name)}`
    );

    return checkResponse(response);
}

// 9. Fetch Today's Medicines
export async function fetchTodayMedicines() {
    const response = await fetch(`${BASE_URL}/Today`);
    return checkResponse(response);
}

// 10. Fetch Reminder Status
export async function fetchMedicineStatus() {
    const response = await fetch(`${BASE_URL}/status`);
    return checkResponse(response);
}

// 11. Register User
export async function registerUser(data) {
    const response = await fetch(`${BASE_URL}/Users`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    return checkResponse(response);
}

// 12. Fetch All Users
export async function fetchAllUsers() {
    const response = await fetch(`${BASE_URL}/Users`);
    return checkResponse(response);
}

// 13. Fetch User by ID
export async function fetchUserById(id) {
    const response = await fetch(`${BASE_URL}/Users/${id}`);
    return checkResponse(response);
}

// 14. Update User
export async function updateUser(id, data) {
    const response = await fetch(`${BASE_URL}/Users/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    return checkResponse(response);
}

// 15. Delete User
export async function deleteUser(id) {
    const response = await fetch(`${BASE_URL}/Users/${id}`, {
        method: "DELETE"
    });

    return checkResponse(response);
}
