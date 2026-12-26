const express = require("express");
const Syllabus = require("../models/Syllabus");
const protect = require("../middleware/auth");

const router = express.Router();
router.use(protect);

// GET all subjects
router.get("/", async (req, res) => {
  try {
    const items = await Syllabus.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ADD new subject
router.post("/", async (req, res) => {
  try {
    const { subject } = req.body;
    if (!subject?.trim()) return res.status(400).json({ error: "Subject name required" });
    const created = await Syllabus.create({
      user: req.userId,
      subject: subject.trim(),
      chapters: [],
    });
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE subject
router.delete("/:id", async (req, res) => {
  try {
    await Syllabus.findOneAndDelete({ _id: req.params.id, user: req.userId });
    res.json({ message: "Subject deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ADD chapter to subject
router.post("/:id/chapter", async (req, res) => {
  try {
    const { name } = req.body;
    const item = await Syllabus.findOne({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ error: "Subject not found" });

    item.chapters.push({ name: name.trim(), topics: [] });
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE chapter
router.delete("/:id/chapter/:chapterId", async (req, res) => {
  try {
    const item = await Syllabus.findOne({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ error: "Subject not found" });

    item.chapters = item.chapters.filter((c) => c._id.toString() !== req.params.chapterId);
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ADD topic to chapter
router.post("/:id/chapter/:chapterId/topic", async (req, res) => {
  try {
    const { name } = req.body;
    const item = await Syllabus.findOne({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ error: "Subject not found" });

    const chapter = item.chapters.id(req.params.chapterId);
    if (!chapter) return res.status(404).json({ error: "Chapter not found" });

    chapter.topics.push({ name: name.trim(), completed: false });
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// TOGGLE topic completed (tick/untick)
router.patch("/:id/chapter/:chapterId/topic/:topicId", async (req, res) => {
  try {
    const item = await Syllabus.findOne({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ error: "Subject not found" });

    const chapter = item.chapters.id(req.params.chapterId);
    const topic = chapter?.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ error: "Topic not found" });

    topic.completed = !topic.completed;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE topic
router.delete("/:id/chapter/:chapterId/topic/:topicId", async (req, res) => {
  try {
    const item = await Syllabus.findOne({ _id: req.params.id, user: req.userId });
    if (!item) return res.status(404).json({ error: "Subject not found" });

    const chapter = item.chapters.id(req.params.chapterId);
    if (!chapter) return res.status(404).json({ error: "Chapter not found" });

    chapter.topics = chapter.topics.filter((t) => t._id.toString() !== req.params.topicId);
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;