const express = require("express");
const FocusSession = require("../models/FocusSession");
const protect = require("../middleware/auth");

const router = express.Router();

router.use(protect);

// 1. GET logged-in user's focus sessions + today's total minutes
router.get("/", async (req, res) => {
  try {
    const todayStr = new Date().toISOString().split("T")[0];
    const sessions = await FocusSession.find({ user: req.userId }).sort({ createdAt: -1 });

    const todayMinutes = sessions
      .filter((s) => s.date === todayStr)
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    res.json({ sessions, todayMinutes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. POST save completed focus session
router.post("/", async (req, res) => {
  try {
    const { durationMinutes, subject } = req.body;
    const todayStr = new Date().toISOString().split("T")[0];

    const newSession = await FocusSession.create({
      durationMinutes: Number(durationMinutes) || 25,
      subject: subject?.trim() || "General Study",
      date: todayStr,
      user: req.userId
    });

    res.status(201).json(newSession);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;