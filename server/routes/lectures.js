const express = require("express");
const multer = require("multer");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");
const Lecture = require("../models/Lecture");

const router = express.Router();

const DIR = path.join(__dirname, "..", "uploads", "lectures");
fs.mkdirSync(DIR, { recursive: true });

const RETENTION_DAYS = 183; // about 6 months
const DAY = 24 * 60 * 60 * 1000;

const upload = multer({
    storage: multer.diskStorage({
        destination: DIR,
        filename: (_req, _file, cb) =>
            cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webm`),
    }),
    limits: { fileSize: 1024 * 1024 * 1024 }, // 1 GB per lecture
});

// token comes from the Authorization header, or ?token= (the <video> tag can't send headers)
function auth(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : req.query.token;
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET); // <- change JWT_SECRET if your .env uses another name
        next();
    } catch {
        res.status(401).json({ error: "Please log in again" });
    }
}

function teacherOnly(req, res, next) {
    if (req.user.role !== "teacher") return res.status(403).json({ error: "Teachers only" });
    next();
}

// save a recording
router.post("/", auth, teacherOnly, upload.single("video"), async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: "No video received" });
        let transcript = [];
        try {
            transcript = JSON.parse(req.body.transcript || "[]");
        } catch { /* ignore bad transcript */ }

        const lecture = await Lecture.create({
            title: String(req.body.title || "Untitled lesson").slice(0, 120),
            room: req.body.room || "SCI8",
            teacher: req.user.name,
            teacherId: req.user.id,
            duration: Number(req.body.duration) || 0,
            transcript,
            file: req.file.filename,
            size: req.file.size,
            expiresAt: new Date(Date.now() + RETENTION_DAYS * DAY),
        });
        res.json({ id: lecture._id });
    } catch (err) {
        console.error("Save lecture failed:", err.message);
        res.status(500).json({ error: "Could not save the lecture" });
    }
});

// list (newest first, without the transcript)
// list (newest first, without the transcript)
router.get("/", auth, async (req, res) => {
    try {
        const filter = { expiresAt: { $gt: new Date() } };
        if (req.query.room) filter.room = req.query.room;
        const items = await Lecture.find(filter).select("-transcript").sort({ createdAt: -1 });
        res.json(items);
    } catch (err) {
        console.error("List lectures failed:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// stream the video (supports seeking)
router.get("/:id/video", auth, async (req, res) => {
    try {
        const lec = await Lecture.findById(req.params.id);
        if (!lec) return res.sendStatus(404);
        const file = path.join(DIR, lec.file);
        if (!fs.existsSync(file)) return res.sendStatus(404);

        const size = fs.statSync(file).size;
        const range = req.headers.range;
        if (range) {
            const [s, e] = range.replace(/bytes=/, "").split("-");
            const start = parseInt(s, 10);
            const end = e ? parseInt(e, 10) : size - 1;
            res.writeHead(206, {
                "Content-Range": `bytes ${start}-${end}/${size}`,
                "Accept-Ranges": "bytes",
                "Content-Length": end - start + 1,
                "Content-Type": "video/webm",
            });
            fs.createReadStream(file, { start, end }).pipe(res);
        } else {
            res.writeHead(200, {
                "Content-Length": size,
                "Accept-Ranges": "bytes",
                "Content-Type": "video/webm",
            });
            fs.createReadStream(file).pipe(res);
        }
    } catch {
        res.sendStatus(404);
    }
});

// one lecture with its transcript
router.get("/:id", auth, async (req, res) => {
    try {
        const lec = await Lecture.findById(req.params.id);
        if (!lec) return res.sendStatus(404);
        res.json(lec);
    } catch {
        res.sendStatus(404);
    }
});

// delete early
router.delete("/:id", auth, teacherOnly, async (req, res) => {
    try {
        const lec = await Lecture.findByIdAndDelete(req.params.id);
        if (lec) fs.unlink(path.join(DIR, lec.file), () => { });
        res.json({ ok: true });
    } catch {
        res.sendStatus(404);
    }
});

// delete recordings older than 6 months (file and database record)
async function purgeExpired() {
    try {
        const old = await Lecture.find({ expiresAt: { $lte: new Date() } });
        for (const lec of old) {
            fs.unlink(path.join(DIR, lec.file), () => { });
            await lec.deleteOne();
        }
        if (old.length) console.log(`Purged ${old.length} expired lecture(s)`);
    } catch (err) {
        console.error("Purge failed:", err.message);
    }
}

router.purgeExpired = purgeExpired;
module.exports = router;