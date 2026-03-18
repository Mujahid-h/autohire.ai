const Joi = require('joi');

const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(128).required(),
    name: Joi.string().min(2).max(255).required(),
    role: Joi.string().valid('admin', 'recruiter').default('recruiter')
  }),

  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  }),

  createJob: Joi.object({
    title: Joi.string().min(3).max(255).required(),
    description: Joi.string().min(10).required(),
    requirements: Joi.array().items(Joi.string()).default([]),
    department: Joi.string().max(100).allow('', null),
    location: Joi.string().max(255).allow('', null),
    salary_range: Joi.string().max(100).allow('', null),
    employment_type: Joi.string().valid('full-time', 'part-time', 'contract', 'internship').default('full-time'),
    status: Joi.string().valid('draft', 'active', 'closed').default('active')
  }),

  startInterview: Joi.object({
    candidate_id: Joi.number().integer().positive().required(),
    job_id: Joi.number().integer().positive().required(),
    type: Joi.string().valid('ai-screening', 'technical', 'behavioral', 'final').default('ai-screening')
  }),

  submitResponse: Joi.object({
    question_index: Joi.number().integer().min(0).required(),
    response: Joi.string().min(1).required()
  }),

  scheduleInterview: Joi.object({
    interview_id: Joi.number().integer().positive().required(),
    scheduled_at: Joi.date().iso().required(),
    notes: Joi.string().allow('', null)
  }),

  sendNotification: Joi.object({
    to: Joi.string().email().required(),
    subject: Joi.string().required(),
    template: Joi.string().valid('interview_scheduled', 'interview_completed', 'evaluation_ready', 'status_update').required(),
    data: Joi.object().default({})
  })
};

const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) {
      return next(new Error(`Validation schema '${schemaName}' not found`));
    }
    const { error, value } = schema.validate(req.body, { abortEarly: false, stripUnknown: true });
    if (error) {
      return res.status(400).json({
        error: 'Validation Error',
        details: error.details.map(d => ({ field: d.path.join('.'), message: d.message }))
      });
    }
    req.body = value;
    next();
  };
};

module.exports = { schemas, validate };
