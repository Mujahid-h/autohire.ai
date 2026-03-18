require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const express = require('express');
const cors = require('cors');
const { db, authMiddleware, errorHandler, logger } = require('../../shared');

const app = express();
const PORT = process.env.EVALUATION_SERVICE_PORT || 3004;

app.use(cors());
app.use(express.json());

// AI evaluation (with mock fallback)
async function evaluateInterview(interview, candidate, job) {
  const questions = interview.questions || [];
  const responses = interview.responses || [];

  if (process.env.OPENAI_API_KEY) {
    try {
      const qaText = questions.map((q, i) => {
        const r = responses.find(r => r.question_index === i);
        return `Q: ${q.text}\nA: ${r ? r.response : 'No response'}`;
      }).join('\n\n');

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{
            role: 'system',
            content: `You are a hiring evaluator. Score the candidate on these categories: technical_skills, problem_solving, communication, experience_relevance, cultural_fit (each 0-10). Also provide: overall_score (0-10), recommendation (strong-hire/hire/maybe/no-hire), summary (text), strengths (array), weaknesses (array). Return as JSON.`
          }, {
            role: 'user',
            content: `Job: ${job.title}\nRequirements: ${JSON.stringify(job.requirements)}\n\nInterview Transcript:\n${qaText}`
          }],
          temperature: 0.3,
          max_tokens: 1000
        })
      });
      const data = await res.json();
      return JSON.parse(data.choices[0].message.content);
    } catch (err) {
      logger.warn('OpenAI evaluation failed, using mock:', err.message);
    }
  }

  // Mock evaluation
  const answeredCount = responses.length;
  const totalQuestions = questions.length;
  const completionRate = totalQuestions > 0 ? answeredCount / totalQuestions : 0;

  // Score based on response quality heuristics
  const avgResponseLength = responses.reduce((sum, r) => sum + (r.response || '').length, 0) / (answeredCount || 1);
  const qualityFactor = Math.min(avgResponseLength / 200, 1);

  const baseScore = (completionRate * 6 + qualityFactor * 4);
  const variation = () => (Math.random() * 2 - 1);

  const scores = {
    technical_skills: Math.min(10, Math.max(1, baseScore + variation())).toFixed(1) * 1,
    problem_solving: Math.min(10, Math.max(1, baseScore + variation())).toFixed(1) * 1,
    communication: Math.min(10, Math.max(1, baseScore + variation() + 0.5)).toFixed(1) * 1,
    experience_relevance: Math.min(10, Math.max(1, baseScore + variation())).toFixed(1) * 1,
    cultural_fit: Math.min(10, Math.max(1, baseScore + variation() + 0.3)).toFixed(1) * 1
  };

  const overall = Object.values(scores).reduce((s, v) => s + v, 0) / Object.values(scores).length;
  const overallScore = Math.round(overall * 10) / 10;

  let recommendation;
  if (overallScore >= 8) recommendation = 'strong-hire';
  else if (overallScore >= 6.5) recommendation = 'hire';
  else if (overallScore >= 5) recommendation = 'maybe';
  else recommendation = 'no-hire';

  return {
    scores,
    overall_score: overallScore,
    recommendation,
    summary: `Candidate ${candidate.name} completed ${answeredCount}/${totalQuestions} questions for the ${job.title} position. ${overallScore >= 7 ? 'Strong performance across multiple areas.' : overallScore >= 5 ? 'Adequate performance with room for improvement.' : 'Below expectations in key areas.'}`,
    strengths: [
      answeredCount === totalQuestions ? 'Completed all interview questions' : null,
      scores.communication >= 7 ? 'Good communication skills' : null,
      scores.technical_skills >= 7 ? 'Strong technical knowledge' : null,
      scores.problem_solving >= 7 ? 'Effective problem-solving approach' : null,
    ].filter(Boolean),
    weaknesses: [
      answeredCount < totalQuestions ? `Only answered ${answeredCount} of ${totalQuestions} questions` : null,
      scores.technical_skills < 6 ? 'Technical skills need improvement' : null,
      avgResponseLength < 100 ? 'Responses could be more detailed' : null,
    ].filter(Boolean)
  };
}

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'evaluation-service' });
});

// Evaluate an interview
app.post('/api/evaluations/evaluate/:interviewId', authMiddleware, async (req, res, next) => {
  try {
    const interview = await db.Interview.findByPk(req.params.interviewId, {
      include: [
        { model: db.Candidate, as: 'candidate' },
        { model: db.Job, as: 'job' }
      ]
    });

    if (!interview) return res.status(404).json({ error: 'Interview not found' });
    if (interview.status !== 'completed') {
      return res.status(400).json({ error: 'Interview must be completed before evaluation' });
    }

    // Check if already evaluated
    const existing = await db.Evaluation.findOne({ where: { interview_id: interview.id } });
    if (existing) {
      return res.status(409).json({ error: 'Interview already evaluated', evaluation: existing });
    }

    const result = await evaluateInterview(interview, interview.candidate, interview.job);

    const evaluation = await db.Evaluation.create({
      interview_id: interview.id,
      candidate_id: interview.candidate_id,
      scores: result.scores,
      overall_score: result.overall_score,
      recommendation: result.recommendation,
      summary: result.summary,
      strengths: result.strengths,
      weaknesses: result.weaknesses
    });

    // Update candidate status
    await interview.candidate.update({ status: 'evaluated' });

    logger.info(`Evaluation created for interview ${interview.id}: ${result.recommendation} (${result.overall_score})`);
    res.status(201).json({ message: 'Evaluation completed', evaluation });
  } catch (err) {
    next(err);
  }
});

// Get ranked candidates for a job
app.get('/api/evaluations/rankings/:jobId', authMiddleware, async (req, res, next) => {
  try {
    const evaluations = await db.Evaluation.findAll({
      include: [{
        model: db.Interview,
        as: 'interview',
        where: { job_id: req.params.jobId },
        include: [{ model: db.Job, as: 'job', attributes: ['id', 'title'] }]
      }, {
        model: db.Candidate,
        as: 'candidate',
        attributes: ['id', 'name', 'email', 'status', 'parsed_data']
      }],
      order: [['overall_score', 'DESC']]
    });

    res.json({
      job_id: parseInt(req.params.jobId),
      rankings: evaluations.map((e, index) => ({
        rank: index + 1,
        candidate: e.candidate,
        overall_score: e.overall_score,
        recommendation: e.recommendation,
        scores: e.scores,
        summary: e.summary
      }))
    });
  } catch (err) {
    next(err);
  }
});

// Get evaluation by ID
app.get('/api/evaluations/:id', authMiddleware, async (req, res, next) => {
  try {
    const evaluation = await db.Evaluation.findByPk(req.params.id, {
      include: [
        { model: db.Interview, as: 'interview', include: [{ model: db.Job, as: 'job' }] },
        { model: db.Candidate, as: 'candidate' }
      ]
    });
    if (!evaluation) return res.status(404).json({ error: 'Evaluation not found' });
    res.json({ evaluation });
  } catch (err) {
    next(err);
  }
});

// List all evaluations
app.get('/api/evaluations', authMiddleware, async (req, res, next) => {
  try {
    const evaluations = await db.Evaluation.findAll({
      include: [
        { model: db.Candidate, as: 'candidate', attributes: ['id', 'name', 'email'] },
        { model: db.Interview, as: 'interview', attributes: ['id', 'job_id', 'type'], include: [{ model: db.Job, as: 'job', attributes: ['id', 'title'] }] }
      ],
      order: [['overall_score', 'DESC']]
    });
    res.json({ evaluations });
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

const start = async () => {
  try {
    await db.sequelize.authenticate();
    logger.info('Database connected');
    app.listen(PORT, () => logger.info(`📊 Evaluation Service running on port ${PORT}`));
  } catch (err) {
    logger.error('Evaluation Service startup failed:', err);
    process.exit(1);
  }
};

start();
module.exports = app;
