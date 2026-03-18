const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Candidate = sequelize.define('Candidate', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      validate: { isEmail: true }
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    resume_url: {
      type: DataTypes.STRING(500),
      allowNull: true
    },
    resume_text: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    parsed_data: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: {},
      comment: 'Extracted skills, experience, education, keywords'
    },
    status: {
      type: DataTypes.ENUM('new', 'screening', 'interviewing', 'evaluated', 'hired', 'rejected'),
      defaultValue: 'new'
    },
    applied_job_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    }
  }, {
    tableName: 'candidates',
    timestamps: true,
    underscored: true
  });

  return Candidate;
};
