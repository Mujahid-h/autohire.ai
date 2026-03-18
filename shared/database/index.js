const { Sequelize } = require('sequelize');
const config = require('./config');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging,
    define: dbConfig.define,
    pool: dbConfig.pool || {
      max: 10,
      min: 2,
      acquire: 30000,
      idle: 10000
    }
  }
);

// Import models
const User = require('./models/User')(sequelize);
const Candidate = require('./models/Candidate')(sequelize);
const Job = require('./models/Job')(sequelize);
const Interview = require('./models/Interview')(sequelize);
const Evaluation = require('./models/Evaluation')(sequelize);

// Define associations
User.hasMany(Job, { foreignKey: 'created_by', as: 'jobs' });
Job.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

Candidate.hasMany(Interview, { foreignKey: 'candidate_id', as: 'interviews' });
Interview.belongsTo(Candidate, { foreignKey: 'candidate_id', as: 'candidate' });

Job.hasMany(Interview, { foreignKey: 'job_id', as: 'interviews' });
Interview.belongsTo(Job, { foreignKey: 'job_id', as: 'job' });

Interview.hasOne(Evaluation, { foreignKey: 'interview_id', as: 'evaluation' });
Evaluation.belongsTo(Interview, { foreignKey: 'interview_id', as: 'interview' });

Candidate.hasMany(Evaluation, { foreignKey: 'candidate_id', as: 'evaluations' });
Evaluation.belongsTo(Candidate, { foreignKey: 'candidate_id', as: 'candidate' });

const db = {
  sequelize,
  Sequelize,
  User,
  Candidate,
  Job,
  Interview,
  Evaluation
};

module.exports = db;
