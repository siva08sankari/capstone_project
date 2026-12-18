// 1. Initialise Express

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
const PORT = 5000;

// 2. All our app is going to use JSON

app.use(express.json());
app.use(cors());

// 3. Connect to MongoDB

mongoose.connect("mongodb://127.0.0.1:27017/MedicineReminder")
.then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
})
.catch(err => console.log(err));

// 4. Create Database Schema

const MedicineSchema = new mongoose.Schema({
    medicineName: String,
    dosage: String,
    date: Date,
    time: String,
    notes: String,
    status: {
        type: String,
        enum: ["Pending", "Taken"],
        default: "Pending"
    }
});

// 5. Create Model

const Medicines = mongoose.model(
    "Medicine",
    MedicineSchema,
    "Medicines"
);

// 6. Health Check

app.get("/", (req, res) => {
    res.send("Medicine Reminder App is running successfully with MongoDB.");
});

// 7. Add Medicine

app.post("/Medicines", async (req, res) => {
    try {
        const Medicine = new Medicines(req.body);

        const result = await Medicine.save();

        console.log(result);

        res.send("Medicine saved successfully");

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 8. Fetch All Medicines

app.get("/Medicines", async (req, res) => {
    try {
        const output = await Medicines.find().sort({
            date: 1,
            time: 1
        });

        res.send(output);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 9. Fetch Medicine by id

app.get("/Medicines/:id", async (req, res) => {
    try {
        const output = await Medicines.findById(req.params.id);

        if (!output) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.send(output);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 10. Update Medicine by ID

app.put("/Medicines/:id", async (req, res) => {
    try {
        const result = await Medicines.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!result) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.send("Medicine updated successfully");

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 11. Delete Medicine by ID

app.delete("/Medicines/:id", async (req, res) => {
    try {
        const result = await Medicines.findByIdAndDelete(
            req.params.id
        );

        if (!result) {
            return res.status(404).json({
                error: "Medicine not found"
            });
        }

        res.send("Medicine deleted successfully");

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 12. Mark Medicine as Taken

app.patch("/Medicines/:id/taken", async (req, res) => {
    try {
        const result = await Medicines.findByIdAndUpdate(
            req.params.id,
            { status: "Taken" },
            { new: true }
        );

        if (!result)
            return res.status(404).json({ error: "Medicine not found" });

        res.json(result);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 13. Search Medicine by Name

app.get("/Search/:name", async (req, res) => {
    try {
        const output = await Medicines.find({
            medicineName: {
                $regex: req.params.name,
                $options: "i"
            }
        });

        res.send(output);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 14. Fetch Today's Medicines

app.get("/Today", async (req, res) => {
    try {
        const start = new Date();
        start.setHours(0, 0, 0, 0);

        const end = new Date(start);
        end.setDate(end.getDate() + 1);

        const output = await Medicines.find({
            date: {
                $gte: start,
                $lt: end
            }
        }).sort({
            time: 1
        });

        res.send(output);

    } catch (error) {
        res.status(500).json({
            error: error.message
        });
    }
});

// 15. Medicine Reminder Status

app.get("/status", async (req, res) => {
    try {
        const medicines = await Medicines.find();

        const now = new Date();

        const output = medicines.map((medicine) => {

            let reminderStatus;

            if (medicine.status === "Taken") {

                reminderStatus = "Taken";

            } else {

                const dateString = new Date(medicine.date)
                    .toISOString()
                    .slice(0, 10);

                const scheduledTime = new Date(
                    dateString + "T" + medicine.time + ":00"
                );

                const difference = now.getTime() - scheduledTime.getTime();

                if (difference < 0) {
                    reminderStatus = "Upcoming";
                }
                else if (difference < 60000) {
                    reminderStatus = "Due Now";
                }
                else {
                    reminderStatus = "Missed";
                }
            }

            return {
                ...medicine.toObject(),
                reminderStatus: reminderStatus
            };
        });

        res.json(output);

    } catch (error) {

        res.status(500).json({
            error: error.message
        });

    }
});
// 16. Create User Schema

const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// 17. Create User Model

const Users = mongoose.model("User", UserSchema, "Users");
// 18. Add User

app.post("/Users", async (req, res) => {
    try {
        const user = new Users(req.body);
        const result = await user.save();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 19. Fetch All Users

app.get("/Users", async (req, res) => {
    try {
        const result = await Users.find();
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 20. Fetch User by ID

app.get("/Users/:id", async (req, res) => {
    try {
        const result = await Users.findById(req.params.id);
        if (!result) return res.status(404).json({ error: "User not found" });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 21. Update User

app.put("/Users/:id", async (req, res) => {
    try {
        const result = await Users.findByIdAndUpdate(
            req.params.id, req.body, { new: true }
        );
        if (!result) return res.status(404).json({ error: "User not found" });
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// 22. Delete User

app.delete("/Users/:id", async (req, res) => {
    try {
        const result = await Users.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ error: "User not found" });
        res.send("User deleted successfully");
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});