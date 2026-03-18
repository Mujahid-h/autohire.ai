const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Evaluation = sequelize.define('Evaluation', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    interview_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      references: { model: 'interviews', key: 'id' }
    },
    candidate_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'candidates', key: 'id' }
    },
    scores: {
      type: DataTypes.JSONB,
      defaultValue: {},
      comment: 'Category-wise scores: { technical: 8, communication: 7, ... }'
    },
    overall_score: {
      type: DataTypes.FLOAT,
      allowNull: true,
      validate: { min: 0, max: 10 }
    },
    recommendation: {
      type: DataTypes.ENUM('strong-hire', 'hire', 'maybe', 'no-hire'),
      allowNull: true
    },
    summary: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'AI-generated evaluation summary'
    },
    strengths: {
      type: DataTypes.JSONB,
      defaultValue: []
    },
    weaknesses: {
      type: DataTypes.JSONB,
      defaultValue: []
    }
  }, {
    tableName: 'evaluations',
    timestamps: true,
    underscored: true
  });

  return Evaluation;
};
