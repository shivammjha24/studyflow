const mongoose = require("mongoose");

const focusSessionSchema = new mongoose.Schema(
  {
    durationMinutes: {
      type: Number,
      required: true,
      default: 25
    },
    subject: {
      type: String,
      default: "General Study",
      trim: true
    },
    date: {
      type: String, // Format: YYYY-MM-DD
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("FocusSession", focusSessionSchema);