require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://sivasankariskmmvv_db_user:b9VeFmk6Xo7mfIlS@cluster0.hql9wym.mongodb.net/MedicineReminder";
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:3000";

// Middleware
app.use(express.json());
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Database connection
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  });

// Schemas
const medicineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    medicineName: { type: String, required: true, trim: true },
    dosage: { type: String, required: true, trim: true },
    date: { type: Date, required: true },
    time: { type: String, required: true, trim: true },
    notes: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["Pending", "Taken"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

const Medicines = mongoose.model("Medicine", medicineSchema, "Medicines");
const Users = mongoose.model("User", userSchema, "Users");

// Helpers
const createToken = (user) =>
  jwt.sign({ userId: user._id, email: user.email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
});

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({ message: "Authentication required" });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.userId, email: payload.email };
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const requireOwnerOrSelf = (req, res, next) => {
  if (req.params.id !== req.user.id) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

// Health check
app.get("/", (req, res) => {
  res.json({ message: "Medicine Reminder API is running." });
});

// Auth / Users
app.post("/Users", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await Users.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await Users.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = createToken(user);
    res.status(201).json({
      message: "Registration successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
});

app.post("/Users/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await Users.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = createToken(user);
    res.json({
      message: "Login successful",
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
});

// User management (self-only)
app.get("/Users", authMiddleware, async (req, res) => {
  try {
    const user = await Users.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json([sanitizeUser(user)]);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
});

app.get("/Users/:id", authMiddleware, requireOwnerOrSelf, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }
    const user = await Users.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(sanitizeUser(user));
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user", error: error.message });
  }
});

app.put("/Users/:id", authMiddleware, requireOwnerOrSelf, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }

    const updates = {};
    if (typeof req.body.name === "string" && req.body.name.trim()) {
      updates.name = req.body.name.trim();
    }
    if (typeof req.body.email === "string" && req.body.email.trim()) {
      updates.email = req.body.email.toLowerCase().trim();
    }
    if (typeof req.body.password === "string" && req.body.password) {
      if (req.body.password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }
      updates.password = await bcrypt.hash(req.body.password, 10);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const user = await Users.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select("-password");

    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User updated successfully", user: sanitizeUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    res.status(500).json({ message: "Failed to update user", error: error.message });
  }
});

app.delete("/Users/:id", authMiddleware, requireOwnerOrSelf, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid user id" });
    }
    const user = await Users.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await Medicines.deleteMany({ userId: req.params.id });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete user", error: error.message });
  }
});

// Medicines (protected, per-user)
app.post("/Medicines", authMiddleware, async (req, res) => {
  try {
    const { medicineName, dosage, date, time, notes, status } = req.body;
    if (!medicineName || !dosage || !date || !time) {
      return res
        .status(400)
        .json({ message: "Medicine name, dosage, date, and time are required" });
    }

    const medicine = await Medicines.create({
      userId: req.user.id,
      medicineName: String(medicineName).trim(),
      dosage: String(dosage).trim(),
      date,
      time: String(time).trim(),
      notes: typeof notes === "string" ? notes.trim() : "",
      status: status === "Taken" ? "Taken" : "Pending",
    });

    res.status(201).json(medicine);
  } catch (error) {
    res.status(500).json({ message: "Failed to add medicine", error: error.message });
  }
});

app.get("/Medicines", authMiddleware, async (req, res) => {
  try {
    const medicines = await Medicines.find({ userId: req.user.id }).sort({ date: 1, time: 1 });
    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch medicines", error: error.message });
  }
});

app.get("/Today", authMiddleware, async (req, res) => {
  try {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const medicines = await Medicines.find({
      userId: req.user.id,
      date: { $gte: start, $lt: end },
    }).sort({ time: 1 });

    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch today's medicines", error: error.message });
  }
});

app.get("/Search/:name", authMiddleware, async (req, res) => {
  try {
    const name = String(req.params.name || "").trim();
    const medicines = await Medicines.find({
      userId: req.user.id,
      medicineName: { $regex: name, $options: "i" },
    }).sort({ date: 1, time: 1 });

    res.json(medicines);
  } catch (error) {
    res.status(500).json({ message: "Failed to search medicines", error: error.message });
  }
});

app.get("/status", authMiddleware, async (req, res) => {
  try {
    const medicines = await Medicines.find({ userId: req.user.id }).sort({ date: 1, time: 1 });
    const now = new Date();

    const output = medicines.map((medicine) => {
      let reminderStatus;

      if (medicine.status === "Taken") {
        reminderStatus = "Taken";
      } else {
        const dateString = new Date(medicine.date).toISOString().slice(0, 10);
        const scheduledTime = new Date(`${dateString}T${medicine.time}:00`);
        const difference = now.getTime() - scheduledTime.getTime();

        if (Number.isNaN(scheduledTime.getTime()) || difference < 0) {
          reminderStatus = "Upcoming";
        } else if (difference < 60000) {
          reminderStatus = "Due Now";
        } else {
          reminderStatus = "Missed";
        }
      }

      return {
        ...medicine.toObject(),
        reminderStatus,
      };
    });

    res.json(output);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch status", error: error.message });
  }
});

app.get("/Medicines/:id", authMiddleware, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid medicine id" });
    }

    const medicine = await Medicines.findOne({ _id: req.params.id, userId: req.user.id });
    if (!medicine) return res.status(404).json({ message: "Medicine not found" });

    res.json(medicine);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch medicine", error: error.message });
  }
});

app.put("/Medicines/:id", authMiddleware, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid medicine id" });
    }

    const allowed = ["medicineName", "dosage", "date", "time", "notes", "status"];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (typeof updates.medicineName === "string") updates.medicineName = updates.medicineName.trim();
    if (typeof updates.dosage === "string") updates.dosage = updates.dosage.trim();
    if (typeof updates.time === "string") updates.time = updates.time.trim();
    if (typeof updates.notes === "string") updates.notes = updates.notes.trim();
    if (updates.status && !["Pending", "Taken"].includes(updates.status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const medicine = await Medicines.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      updates,
      { new: true, runValidators: true }
    );

    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ message: "Medicine updated successfully", medicine });
  } catch (error) {
    res.status(500).json({ message: "Failed to update medicine", error: error.message });
  }
});

app.patch("/Medicines/:id/taken", authMiddleware, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid medicine id" });
    }

    const medicine = await Medicines.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { status: "Taken" },
      { new: true }
    );

    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json(medicine);
  } catch (error) {
    res.status(500).json({ message: "Failed to update medicine status", error: error.message });
  }
});

app.delete("/Medicines/:id", authMiddleware, async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid medicine id" });
    }

    const medicine = await Medicines.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!medicine) return res.status(404).json({ message: "Medicine not found" });
    res.json({ message: "Medicine deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete medicine", error: error.message });
  }
});

// Generic error fallback
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});
