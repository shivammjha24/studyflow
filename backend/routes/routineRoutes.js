const express = require("express");
const router = express.Router();
const Routine = require("../models/Routine");
const authMiddleware = require("../middleware/auth"); // <- apna exact middleware path rakho

// Safe helper: req.user.id / req.user._id / req.userId
const getUserId = (req) => req.user?.id || req.user?._id || req.userId;

// GET user's routine & completed status
router.get("/", authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req);
        let routine = await Routine.findOne({ userId });
        if (!routine) {
            routine = await Routine.create({ userId, slots: [], completedByDate: {} });
        }
        res.json(routine);
    } catch (err) {
        console.error("GET /api/routine error:", err);
        res.status(500).json({ message: "Error fetching routine", error: err.message });
    }
});

// ADD a new routine slot
router.post("/slot", authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req);
        const { day, subject, topic, startTime, endTime } = req.body;

        if (!userId) {
            return res.status(401).json({ message: "User ID missing from auth token" });
        }

        let routine = await Routine.findOne({ userId });
        if (!routine) {
            routine = new Routine({ userId, slots: [], completedByDate: {} });
        }

        routine.slots.push({ day, subject, topic, startTime, endTime });
        routine.slots.sort((a, b) => a.startTime.localeCompare(b.startTime));
        await routine.save();

        res.status(201).json(routine);
    } catch (err) {
        console.error("POST /api/routine/slot error:", err);
        res.status(500).json({ message: "Error adding slot", error: err.message });
    }
});

// DELETE a routine slot
router.delete("/slot/:slotId", authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req);
        const routine = await Routine.findOne({ userId });
        if (!routine) return res.status(404).json({ message: "Routine not found" });

        routine.slots = routine.slots.filter((s) => s._id.toString() !== req.params.slotId);
        await routine.save();

        res.json(routine);
    } catch (err) {
        console.error("DELETE /api/routine/slot error:", err);
        res.status(500).json({ message: "Error deleting slot", error: err.message });
    }
});

// TOGGLE completed status for a specific date
router.post("/toggle", authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req);
        const { dateKey, slotId } = req.body;
        let routine = await Routine.findOne({ userId });
        if (!routine) return res.status(404).json({ message: "Routine not found" });

        const currentList = routine.completedByDate.get(dateKey) || [];
        const updatedList = currentList.includes(slotId)
            ? currentList.filter((id) => id !== slotId)
            : [...currentList, slotId];

        routine.completedByDate.set(dateKey, updatedList);
        await routine.save();

        res.json(routine);
    } catch (err) {
        console.error("POST /api/routine/toggle error:", err);
        res.status(500).json({ message: "Error updating status", error: err.message });
    }
});
// EDIT an existing routine slot
router.put("/slot/:slotId", authMiddleware, async (req, res) => {
    try {
        const userId = getUserId(req);
        const { subject, topic, startTime, endTime } = req.body;
        const routine = await Routine.findOne({ userId });
        if (!routine) return res.status(404).json({ message: "Routine not found" });

        const slot = routine.slots.id(req.params.slotId);
        if (!slot) return res.status(404).json({ message: "Slot not found" });

        if (subject !== undefined) slot.subject = subject.trim();
        if (topic !== undefined) slot.topic = topic.trim();
        if (startTime) slot.startTime = startTime;
        if (endTime) slot.endTime = endTime;

        routine.slots.sort((a, b) => a.startTime.localeCompare(b.startTime));
        await routine.save();

        res.json(routine);
    } catch (err) {
        console.error("PUT /api/routine/slot error:", err);
        res.status(500).json({ message: "Error updating slot", error: err.message });
    }
});

module.exports = router;