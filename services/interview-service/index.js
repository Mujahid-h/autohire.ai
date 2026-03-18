require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const express = require('express');
const cors = require('cors');
const { db, authMiddleware, errorHandler, logger, validate } = require('../../shared');

const app = express();
const PORT = process.env.INTERVIEW_SERVICE_PORT || 3003;

app.use(cors());
app.use(express.json());

// Generate interview questions using AI (with mock fallback)
async function generateQuestions(job, candidateParsedData) {
  if (process.env.OPENAI_API_KEY) {
    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{
            role: 'system',
            content: 'You are a professional interviewer. Generate 5 interview questions based on the job requirements and candidate background. Return a JSON array of objects with "text" and "category" (technical/behavioral/situational) fields.'
          }, {
            role: 'user',
            content: `Job: ${job.title}\nRequirements: ${JSON.stringify(job.requirements)}\nCandidate Skills: ${JSON.stringify(candidateParsedData?.skills || [])}\nExperience: ${candidateParsedData?.experience_years || 'Unknown'} years`
          }],
          temperature: 0.7,
          max_tokens: 1000
        })
      });
      const data = await response.json();
      return JSON.parse(data.choices[0].message.content);
    } catch (err) {
      logger.warn('OpenAI question gen failed, using mock:', err.message);
    }
  }

  // Mock questions based on job requirements
  const requirements = job.requirements || [];
  const skills = candidateParsedData?.skills || [];
  
  const technicalQuestions = [
    { text: `Describe your experience with ${requirements[0] || 'the primary technologies'} listed in this role. What projects have you built?`, category: 'technical' },
    { text: `How would you approach designing a scalable system for ${job.title.toLowerCase().includes('engineer') ? 'high-traffic applications' : 'this domain'}?`, category: 'technical' },
    { text: `What best practices do you follow for ${requirements[1] || 'code quality and testing'}?`, category: 'technical' }
  ];

  const behavioralQuestions = [
    { text: 'Tell me about a time you faced a significant technical challenge. How did you overcome it?', category: 'behavioral' },
    { text: 'How do you handle disagreements with team members during technical discussions?', category: 'behavioral' }
  ];

  return [...technicalQuestions, ...behavioralQuestions];
}

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'interview-service' });
});

// Start new interview
app.post('/api/interviews/start', authMiddleware, validate('startInterview'), async (req, res, next) => {
  try {
    const { candidate_id, job_id, type } = req.body;

    const candidate = await db.Candidate.findByPk(candidate_id);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    const job = await db.Job.findByPk(job_id);
    if (!job) return res.status(404).json({ error: 'Job not found' });

    // Generate AI questions
    const questions = await generateQuestions(job, candidate.parsed_data);

    const interview = await db.Interview.create({
      candidate_id,
      job_id,
      type: type || 'ai-screening',
      status: 'in-progress',
      started_at: new Date(),
      questions,
      responses: [],
      current_question_index: 0
    });

    // Update candidate status
    await candidate.update({ status: 'interviewing' });

    logger.info(`Interview started: ${candidate.name} for ${job.title}`);
    res.status(201).json({
      message: 'Interview started',
      interview: {
        id: interview.id,
        status: interview.status,
        total_questions: questions.length,
        current_question: questions[0],
        current_question_index: 0
      }
    });
  } catch (err) {
    next(err);
  }
});

// Submit response to question
app.post('/api/interviews/:id/respond', authMiddleware, validate('submitResponse'), async (req, res, next) => {
  try {
    const interview = await db.Interview.findByPk(req.params.id);
    if (!interview) return res.status(404).json({ error: 'Interview not found' });
    if (interview.status === 'completed') {
      return res.status(400).json({ error: 'Interview already completed' });
    }

    const { question_index, response } = req.body;
    const responses = [...interview.responses, { question_index, response, timestamp: new Date() }];
    const nextIndex = interview.current_question_index + 1;
    const isComplete = nextIndex >= interview.questions.length;

    await interview.update({
      responses,
      current_question_index: nextIndex,
      status: isComplete ? 'completed' : 'in-progress',
      completed_at: isComplete ? new Date() : null
    });

    const result = {
      message: isComplete ? 'Interview completed' : 'Response recorded',
      interview_id: interview.id,
      status: isComplete ? 'completed' : 'in-progress',
      responses_count: responses.length,
      total_questions: interview.questions.length
    };

    if (!isComplete) {
      result.next_question = interview.questions[nextIndex];
      result.next_question_index = nextIndex;
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// Get interview details
app.get('/api/interviews/:id', authMiddleware, async (req, res, next) => {
  try {
    const interview = await db.Interview.findByPk(req.params.id, {
      include: [
        { model: db.Candidate, as: 'candidate', attributes: ['id', 'name', 'email'] },
        { model: db.Job, as: 'job', attributes: ['id', 'title', 'department'] },
        { model: db.Evaluation, as: 'evaluation' }
      ]
    });
    if (!interview) return res.status(404).json({ error: 'Interview not found' });
    res.json({ interview });
  } catch (err) {
    next(err);
  }
});

// List all interviews
app.get('/api/interviews', authMiddleware, async (req, res, next) => {
  try {
    const { status, candidate_id, job_id, page = 1, limit = 20 } = req.query;
    const where = {};
    if (status) where.status = status;
    if (candidate_id) where.candidate_id = candidate_id;
    if (job_id) where.job_id = job_id;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const { rows: interviews, count: total } = await db.Interview.findAndCountAll({
      where,
      include: [
        { model: db.Candidate, as: 'candidate', attributes: ['id', 'name', 'email'] },
        { model: db.Job, as: 'job', attributes: ['id', 'title'] }
      ],
      order: [['created_at', 'DESC']],
      limit: parseInt(limit),
      offset
    });

    res.json({ interviews, total, page: parseInt(page), totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

const start = async () => {
  try {
    await db.sequelize.authenticate();
    logger.info('Database connected');
    app.listen(PORT, () => logger.info(`🎤 Interview Service running on port ${PORT}`));
  } catch (err) {
    logger.error('Interview Service startup failed:', err);
    process.exit(1);
  }
};

start();
module.exports = app;
