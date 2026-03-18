require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const { authMiddleware, errorHandler, logger, validate } = require('../../shared');

const app = express();
const PORT = process.env.NOTIFICATION_SERVICE_PORT || 3006;

app.use(cors());
app.use(express.json());

// In-memory notification log (in production, use a DB table)
const notificationLog = [];

// Email transporter (falls back to console logging for MVP)
let transporter;
if (process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
} else {
  logger.info('SMTP not configured - notifications will be logged to console');
}

const templates = {
  interview_scheduled: (data) => ({
    subject: `Interview Scheduled: ${data.jobTitle}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: linear-gradient(135deg, #0f172a, #1e293b); color: #e2e8f0; border-radius: 16px;">
        <h1 style="color: #818cf8; margin-bottom: 24px;">📅 Interview Scheduled</h1>
        <p>Hello <strong>${data.candidateName}</strong>,</p>
        <p>Your interview for the <strong>${data.jobTitle}</strong> position has been scheduled:</p>
        <div style="background: rgba(129, 140, 248, 0.1); border: 1px solid rgba(129, 140, 248, 0.3); border-radius: 12px; padding: 20px; margin: 20px 0;">
          <p><strong>📆 Date:</strong> ${data.scheduledAt}</p>
          <p><strong>💼 Position:</strong> ${data.jobTitle}</p>
          <p><strong>📝 Type:</strong> ${data.interviewType || 'AI Screening'}</p>
        </div>
        <p>Best of luck!</p>
        <p style="color: #94a3b8;">— AutoHire AI Team</p>
      </div>
    `
  }),
  interview_completed: (data) => ({
    subject: `Interview Completed: ${data.candidateName}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: linear-gradient(135deg, #0f172a, #1e293b); color: #e2e8f0; border-radius: 16px;">
        <h1 style="color: #34d399; margin-bottom: 24px;">✅ Interview Completed</h1>
        <p>The interview with <strong>${data.candidateName}</strong> for <strong>${data.jobTitle}</strong> has been completed.</p>
        <p>Questions answered: ${data.responsesCount}/${data.totalQuestions}</p>
        <p style="color: #94a3b8;">— AutoHire AI</p>
      </div>
    `
  }),
  evaluation_ready: (data) => ({
    subject: `Evaluation Ready: ${data.candidateName}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: linear-gradient(135deg, #0f172a, #1e293b); color: #e2e8f0; border-radius: 16px;">
        <h1 style="color: #fbbf24; margin-bottom: 24px;">📊 Evaluation Ready</h1>
        <p>The evaluation for <strong>${data.candidateName}</strong> is ready.</p>
        <div style="background: rgba(251, 191, 36, 0.1); border: 1px solid rgba(251, 191, 36, 0.3); border-radius: 12px; padding: 20px; margin: 20px 0;">
          <p><strong>Score:</strong> ${data.overallScore}/10</p>
          <p><strong>Recommendation:</strong> ${data.recommendation}</p>
        </div>
        <p style="color: #94a3b8;">— AutoHire AI</p>
      </div>
    `
  }),
  status_update: (data) => ({
    subject: `Application Update: ${data.jobTitle}`,
    html: `
      <div style="font-family: 'Inter', sans-serif; max-width: 600px; margin: 0 auto; padding: 32px; background: linear-gradient(135deg, #0f172a, #1e293b); color: #e2e8f0; border-radius: 16px;">
        <h1 style="color: #818cf8;">Application Update</h1>
        <p>Hello <strong>${data.candidateName}</strong>,</p>
        <p>${data.message || 'Your application status has been updated.'}</p>
        <p style="color: #94a3b8;">— AutoHire AI Team</p>
      </div>
    `
  })
};

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', service: 'notification-service' });
});

// Send notification
app.post('/api/notifications/send', authMiddleware, validate('sendNotification'), async (req, res, next) => {
  try {
    const { to, subject, template, data } = req.body;

    const templateFn = templates[template];
    if (!templateFn) {
      return res.status(400).json({ error: `Unknown template: ${template}` });
    }

    const emailContent = templateFn(data);
    const notification = {
      id: notificationLog.length + 1,
      to,
      subject: subject || emailContent.subject,
      template,
      status: 'pending',
      created_at: new Date().toISOString(),
      sent_by: req.user.email
    };

    if (transporter) {
      try {
        await transporter.sendMail({
          from: process.env.EMAIL_FROM || 'noreply@autohire.ai',
          to,
          subject: notification.subject,
          html: emailContent.html
        });
        notification.status = 'sent';
        logger.info(`Email sent to ${to}: ${notification.subject}`);
      } catch (emailErr) {
        notification.status = 'failed';
        notification.error = emailErr.message;
        logger.error(`Email failed to ${to}:`, emailErr.message);
      }
    } else {
      notification.status = 'logged';
      logger.info(`📧 [MOCK EMAIL] To: ${to} | Subject: ${notification.subject}`);
      logger.info(`   Template: ${template} | Data: ${JSON.stringify(data)}`);
    }

    notificationLog.push(notification);
    res.status(201).json({ message: `Notification ${notification.status}`, notification });
  } catch (err) {
    next(err);
  }
});

// List notification history
app.get('/api/notifications', authMiddleware, async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const start = (parseInt(page) - 1) * parseInt(limit);
    const end = start + parseInt(limit);
    const sorted = [...notificationLog].reverse();

    res.json({
      notifications: sorted.slice(start, end),
      total: notificationLog.length,
      page: parseInt(page)
    });
  } catch (err) {
    next(err);
  }
});

app.use(errorHandler);

app.listen(PORT, () => logger.info(`📧 Notification Service running on port ${PORT}`));

module.exports = app;
