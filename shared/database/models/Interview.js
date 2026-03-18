const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Interview = sequelize.define('Interview', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    candidate_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'candidates', key: 'id' }
    },
    job_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'jobs', key: 'id' }
    },
    type: {
      type: DataTypes.ENUM('ai-screening', 'technical', 'behavioral', 'final'),
      defaultValue: 'ai-screening'
    },
    status: {
      type: DataTypes.ENUM('scheduled', 'in-progress', 'completed', 'cancelled'),
      defaultValue: 'scheduled'
    },
    scheduled_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    started_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    questions: {
      type: DataTypes.JSONB,
      defaultValue: [],
      comment: 'Array of generated interview questions'
    },
    responses: {
      type: DataTypes.JSONB,
      defaultValue: [],
      comment: 'Array of candidate responses with question index'
    },
    current_question_index: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'interviews',
    timestamps: true,
    underscored: true
  });

  return Interview;
};
