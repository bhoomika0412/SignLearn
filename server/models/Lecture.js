const mongoose = require("mongoose");

const lectureSchema = new mongoose.Schema(
    {
        title: { type: String, required: true },
        room: { type: String, default: "SCI8" },
        teacher: String,
        teacherId: String,
        duration: { type: Number, default: 0 }, // seconds
        transcript: [{ t: Number, text: String }], // t = seconds from start
        file: { type: String, required: true }, // file name inside uploads/lectures
        size: Number,
        expiresAt: { type: Date, required: true, index: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Lecture", lectureSchema);