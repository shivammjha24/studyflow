const mongoose = require("mongoose");

const routineSlotSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    required: true,
  },
  subject: { type: String, required: true, trim: true },
  topic: { type: String, default: "", trim: true },
  startTime: { type: String, required: true }, // "09:00"
  endTime: { type: String, required: true },   // "10:30"
});

const routineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    slots: [routineSlotSchema],
    // Format: { "2026-12-26": ["slotId1", "slotId2"] }
    completedByDate: {
      type: Map,
      of: [String],
      default: {},
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Routine", routineSchema);