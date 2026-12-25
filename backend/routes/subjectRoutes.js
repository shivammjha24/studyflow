const express = require("express");
const Subject = require("../models/Subject");
const protect = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// 1. GET logged-in user's subjects (sorted by nearest exam date)
router.get("/", async (req, res) => {
  try {
    const subjects = await Subject.find({ user: req.userId }).sort({ examDate: 1 });
    res.json(subjects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. POST create subject
router.post("/", async (req, res) => {
  try {
    const { name, examDate, totalTopics, completedTopics } = req.body;
    const newSubject = await Subject.create({
      name,
      examDate,
      totalTopics: Number(totalTopics) || 10,
      completedTopics: Number(completedTopics) || 0,
      user: req.userId
    });
    res.status(201).json(newSubject);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. PUT update subject
router.put("/:id", async (req, res) => {
  try {
    const updatedSubject = await Subject.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      req.body,
      { new: true }
    );
    if (!updatedSubject) {
      return res.status(404).json({ error: "Subject not found" });
    }
    res.json(updatedSubject);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 4. DELETE subject
router.delete("/:id", async (req, res) => {
  try {
    const deletedSubject = await Subject.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });
    if (!deletedSubject) {
      return res.status(404).json({ error: "Subject not found" });
    }
    res.json({ message: "Subject deleted successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;