import express from 'express';
import Shift from '../models/Shift.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// @desc    Get all shifts for user
// @route   GET /api/shifts
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;
    const query = { userId: req.user.id };

    if (status && status !== 'all') {
      query.status = status;
    }

    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) query.startTime.$gte = new Date(startDate);
      if (endDate) query.startTime.$lte = new Date(endDate);
    }

    const shifts = await Shift.find(query).sort({ startTime: -1 });
    res.json(shifts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get active shift
// @route   GET /api/shifts/active
// @access  Private
router.get('/active', protect, async (req, res) => {
  try {
    const activeShift = await Shift.findOne({
      userId: req.user.id,
      endTime: null
    });
    res.json(activeShift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Start new shift
// @route   POST /api/shifts/start
// @access  Private
router.post('/start', protect, async (req, res) => {
  try {
    const existingActive = await Shift.findOne({
      userId: req.user.id,
      endTime: null
    });

    if (existingActive) {
      return res.status(400).json({
        message: 'You already have an active shift',
        activeShift: existingActive
      });
    }

    const user = await User.findById(req.user.id);
    const { hourlyRate, notes } = req.body;

    const shift = await Shift.create({
      userId: req.user.id,
      startTime: new Date(),
      hourlyRate: hourlyRate || user.hourlyRate,
      notes: notes || ''
    });

    res.status(201).json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    End active shift
// @route   PUT /api/shifts/end/:id
// @access  Private
router.put('/end/:id', protect, async (req, res) => {
  try {
    const shift = await Shift.findOne({
      _id: req.params.id,
      userId: req.user.id,
      endTime: null
    });

    if (!shift) {
      return res.status(404).json({ message: 'No active shift found' });
    }

    shift.endTime = new Date();
    await shift.save();

    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Update shift
// @route   PUT /api/shifts/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const shift = await Shift.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    if (shift.status === 'paid') {
      return res.status(400).json({ message: 'Cannot edit a paid shift' });
    }

    const { startTime, endTime, hourlyRate, notes } = req.body;

    if (startTime) shift.startTime = new Date(startTime);
    if (endTime) shift.endTime = new Date(endTime);
    if (hourlyRate !== undefined) shift.hourlyRate = hourlyRate;
    if (notes !== undefined) shift.notes = notes;
    shift.isEdited = true;

    await shift.save();
    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Mark shift as paid
// @route   PUT /api/shifts/:id/pay
// @access  Private
router.put('/:id/pay', protect, async (req, res) => {
  try {
    const shift = await Shift.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    if (shift.status === 'paid') {
      return res.status(400).json({ message: 'Shift is already paid' });
    }

    shift.status = 'paid';
    shift.paymentDate = new Date();
    await shift.save();

    res.json(shift);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Delete shift
// @route   DELETE /api/shifts/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const shift = await Shift.findOne({
      _id: req.params.id,
      userId: req.user.id
    });

    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    if (shift.status === 'paid') {
      return res.status(400).json({ message: 'Cannot delete a paid shift' });
    }

    await Shift.deleteOne({ _id: req.params.id });
    res.json({ message: 'Shift removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get weekly summary
// @route   GET /api/shifts/summary/weekly
// @access  Private
router.get('/summary/weekly', protect, async (req, res) => {
  try {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const shifts = await Shift.find({
      userId: req.user.id,
      endTime: { $ne: null },
      startTime: { $gte: weekStart, $lte: weekEnd }
    });

    const totalHours = shifts.reduce((sum, s) => sum + (s.durationHours || 0), 0);
    const totalEarnings = shifts.reduce((sum, s) => sum + (s.totalEarnings || 0), 0);
    const paidEarnings = shifts.filter(s => s.status === 'paid').reduce((sum, s) => sum + (s.totalEarnings || 0), 0);
    const unpaidEarnings = shifts.filter(s => s.status === 'unpaid').reduce((sum, s) => sum + (s.totalEarnings || 0), 0);

    res.json({
      weekStart,
      weekEnd,
      totalShifts: shifts.length,
      totalHours: parseFloat(totalHours.toFixed(2)),
      totalEarnings: parseFloat(totalEarnings.toFixed(2)),
      paidEarnings: parseFloat(paidEarnings.toFixed(2)),
      unpaidEarnings: parseFloat(unpaidEarnings.toFixed(2))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get today's stats
// @route   GET /api/shifts/stats/today
// @access  Private
router.get('/stats/today', protect, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const shifts = await Shift.find({
      userId: req.user.id,
      startTime: { $gte: today, $lt: tomorrow }
    });

    const completed = shifts.filter(s => s.endTime !== null);
    const active = shifts.find(s => s.endTime === null);

    const totalHours = completed.reduce((sum, s) => sum + (s.durationHours || 0), 0);
    const totalEarnings = completed.reduce((sum, s) => sum + (s.totalEarnings || 0), 0);

    res.json({
      totalShifts: shifts.length,
      completedShifts: completed.length,
      totalHours: parseFloat(totalHours.toFixed(2)),
      totalEarnings: parseFloat(totalEarnings.toFixed(2)),
      activeShift: active || null
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
