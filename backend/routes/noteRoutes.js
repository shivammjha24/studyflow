const express = require("express");
const Note = require("../models/Note");
const protect = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// GET all notes
router.get("/", async (req, res) => {
  try {
    const notes = await Note.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE note (with optional tags & PDF/Image attachment)
router.post("/", async (req, res) => {
  try {
    const { title, content, subject, tags, attachment } = req.body;
    const newNote = await Note.create({
      title,
      content: content || "",
      subject: subject || "General",
      tags: Array.isArray(tags) ? tags : [],
      attachment: attachment?.data ? attachment : undefined,
      user: req.userId,
    });
    res.status(201).json(newNote);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// UPDATE note
router.put("/:id", async (req, res) => {
  try {
    const updatedNote = await Note.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    if (!updatedNote) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json(updatedNote);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE note
router.delete("/:id", async (req, res) => {
  try {
    const deletedNote = await Note.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!deletedNote) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json({ message: "Note deleted successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;