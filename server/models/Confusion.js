const mongoose = require("mongoose");

const confusionSchema = new mongoose.Schema({
  room: String,
  student: String,
  sentence: String,
  time: String,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Confusion", confusionSchema);