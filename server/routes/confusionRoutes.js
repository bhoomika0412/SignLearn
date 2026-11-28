const express = require("express");
const mongoose = require("mongoose");
const Confusion = require("../models/Confusion");
const store = require("../utils/memoryStore");

const router = express.Router();

router.get("/revise/:student", async (req, res) => {
  const { student } = req.params;
  try {
    if (mongoose.connection.readyState === 1) {
      const rows = await Confusion.find({ student }).sort({ createdAt: -1 }).lean();
      return res.json(rows);
    }
    return res.json(store.confusions.filter((c) => c.student === student).reverse());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;