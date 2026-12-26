const mongoose = require("mongoose");

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  completed: { type: Boolean, default: false },
});

const chapterSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  topics: [topicSchema],
});

const syllabusSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subject: { type: String, required: true, trim: true },
    chapters: [chapterSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Syllabus", syllabusSchema);