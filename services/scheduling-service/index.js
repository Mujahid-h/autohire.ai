require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const express = require('express');
const cors = require('cors');
const { db, authMiddleware, errorHandler, logger, validate } = require('../../shared');

const app = express();
const PORT = process.env.SCHEDULING_SERVICE_PORT || 3005;

app.use(cors());
app.use(express.json());

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'scheduling-service' });
});

// Schedule an interview
app.post('/api/scheduling/schedule', authMiddleware, validate('scheduleInterview'), async (req, res, next) => {
  try {
    const { interview_id, scheduled_at, notes } = req.body;

    const interview = await db.Interview.findByPk(interview_id, {
      include: [
        { model: db.Candidate, as: 'candidate', attributes: ['id', 'name', 'email'] },
        { model: db.Job, as: 'job', attributes: ['id', 'title'] }
      ]
    });

    if (!interview) return res.status(404).json({ error: 'Interview not found' });

    await interview.update({
      scheduled_at: new Date(scheduled_at),
      status: 'scheduled',
      notes: notes || interview.notes
    });

    logger.info(`Interview ${interview_id} scheduled for ${scheduled_at}`);
    res.json({
      message: 'Interview scheduled successfully',
      schedule: {
        interview_id: interview.id,
        candidate: interview.candidate,
        job: interview.job,
        scheduled_at: interview.scheduled_at,
        status: interview.status,
        type: interview.type
      }
    });
  } catch (err) {
    next(err);
  }
});

// Get all scheduled interviews
app.get('/api/scheduling', authMiddleware, async (req, res, next) => {
  try {
    const { from, to, status } = req.query;
    const where = {};
    
    if (status) {
      where.status = status;
    } else {
      where.status = ['scheduled', 'in-progress'];
    }

    if (from || to) {
      const { Op } = db.Sequelize;
      where.scheduled_at = {};
      if (from) where.scheduled_at[Op.gte] = new Date(from);
      if (to) where.scheduled_at[Op.lte] = new Date(to);
    }

    const interviews = await db.Interview.findAll({
      where,
      include: [
        { model: db.Candidate, as: 'candidate', attributes: ['id', 'name', 'email'] },
        { model: db.Job, as: 'job', attributes: ['id', 'title', 'department'] }
      ],
      order: [['scheduled_at', 'ASC']]
    });

    res.json({ schedules: interviews });
  } catch (err) {
    next(err);
  }
});

// Update schedule
app.put('/api/scheduling/:id', authMiddleware, async (req, res, next) => {
  try {
    const { scheduled_at, notes } = req.body;
    const interview = await db.Interview.findByPk(req.params.id);
    if (!interview) return res.status(404).json({ error: 'Interview not found' });

    const updates = {};
    if (scheduled_at) updates.scheduled_at = new Date(scheduled_at);
    if (notes !== undefined) updates.notes = notes;

    await interview.update(updates);
    logger.info(`Schedule updated for interview ${req.params.id}`);
    res.json({ message: 'Schedule updated', interview });
  } catch (err) {
    next(err);
  }
});

// Cancel schedule
app.delete('/api/scheduling/:id', authMiddleware, async (req, res, next) => {
  try {
    const interview = await db.Interview.findByPk(req.params.id);
    if (!interview) return res.status(404).json({ error: 'Interview not found' });

    await interview.update({ status: 'cancelled', scheduled_at: null });
    logger.info(`Interview ${req.params.id} cancelled`);
    res.json({ message: 'Interview cancelled' });
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

const start = async () => {
  try {
    await db.sequelize.authenticate();
    logger.info('Database connected');
    app.listen(PORT, () => logger.info(`📅 Scheduling Service running on port ${PORT}`));
  } catch (err) {
    logger.error('Scheduling Service startup failed:', err);
    process.exit(1);
  }
};

start();
module.exports = app;
