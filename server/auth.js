const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true },
        role: { type: String, enum: ["teacher", "student"], required: true },
    },
    { timestamps: true }
);
const User = mongoose.models.User || mongoose.model("User", userSchema);

const secret = () => process.env.JWT_SECRET || "dev-secret-change-me";
const sign = (u) =>
    jwt.sign({ id: u._id, role: u.role, name: u.name }, secret(), { expiresIn: "7d" });
const pub = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

function requireAuth(req, res, next) {
    const h = req.headers.authorization || "";
    const token = h.startsWith("Bearer ") ? h.slice(7) : null;
    try {
        req.user = jwt.verify(token, secret());
        next();
    } catch {
        res.status(401).json({ error: "Please log in" });
    }
}

const requireRole = (...roles) => (req, res, next) =>
    roles.includes(req.user && req.user.role)
        ? next()
        : res.status(403).json({ error: "Not allowed" });

// Socket.io: reject connections without a valid token
function socketAuth(socket, next) {
    try {
        const token = socket.handshake.auth && socket.handshake.auth.token;
        socket.data.user = jwt.verify(token, secret());
        next();
    } catch {
        next(new Error("unauthorized"));
    }
}

const router = express.Router();

router.post("/register", async (req, res) => {
    try {
        const { name, email, password, role, teacherCode } = req.body;
        if (!name || !email || !password || !["teacher", "student"].includes(role))
            return res.status(400).json({ error: "All fields are required" });
        if (password.length < 6)
            return res.status(400).json({ error: "Password must be at least 6 characters" });
        if (role === "teacher" && teacherCode !== (process.env.TEACHER_CODE || "TEACH2026"))
            return res.status(403).json({ error: "Wrong teacher code" });
        if (await User.findOne({ email: email.toLowerCase() }))
            return res.status(409).json({ error: "Email already registered" });

        const user = await User.create({
            name,
            email,
            role,
            passwordHash: await bcrypt.hash(password, 10),
        });
        res.json({ token: sign(user), user: pub(user) });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Server error" });
    }
});

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: (email || "").toLowerCase() });
        if (!user || !(await bcrypt.compare(password || "", user.passwordHash)))
            return res.status(401).json({ error: "Wrong email or password" });
        res.json({ token: sign(user), user: pub(user) });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Server error" });
    }
});

router.get("/me", requireAuth, async (req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ error: "Please log in" });
    res.json({ user: pub(user) });
});

module.exports = { router, User, requireAuth, requireRole, socketAuth };