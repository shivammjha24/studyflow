const mongoose = require("mongoose");

const noteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    subject: { type: String, default: "General", trim: true },
    content: { type: String, default: "" },
    tags: [{ type: String }],
    favorite: { type: Boolean, default: false },
    // PDF ya Image attachment store karne ke liye
    attachment: {
      name: { type: String, default: "" },
      type: { type: String, default: "" }, // e.g. "application/pdf", "image/png"
      data: { type: String, default: "" }, // Base64 Data URL
      size: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Note", noteSchema);