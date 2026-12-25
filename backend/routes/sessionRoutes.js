const express = require("express");
const Session = require("../models/Session");

const router = express.Router();

// 1. GET all study sessions (sorted by date & start time)
router.get("/", async (req, res) => {
  try {
    const sessions = await Session.find().sort({ date: 1, startTime: 1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. POST (create) a new study session
router.post("/", async (req, res) => {
  try {
    const { subject, topic, date, startTime, endTime } = req.body;
    const newSession = await Session.create({
      subject,
      topic,
      date,
      startTime,
      endTime
    });
    res.status(201).json(newSession);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. DELETE a study session
router.delete("/:id", async (req, res) => {
  try {
    const deletedSession = await Session.findByIdAndDelete(req.params.id);
    if (!deletedSession) {
      return res.status(404).json({ error: "Session not found" });
    }
    res.json({ message: "Session deleted successfully" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;