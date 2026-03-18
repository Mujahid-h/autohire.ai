const bcrypt = require('bcryptjs');
const db = require('./index');

const seed = async () => {
  try {
    console.log('🔄 Syncing database...');
    await db.sequelize.sync({ force: true });
    console.log('✅ Database synced');

    // Seed Users
    const adminPassword = await bcrypt.hash('admin123', 10);
    const recruiterPassword = await bcrypt.hash('recruiter123', 10);

    const admin = await db.User.create({
      email: 'admin@autohire.ai',
      password: adminPassword,
      name: 'System Admin',
      role: 'admin'
    });

    const recruiter = await db.User.create({
      email: 'recruiter@autohire.ai',
      password: recruiterPassword,
      name: 'Sarah Johnson',
      role: 'recruiter'
    });

    const recruiter2 = await db.User.create({
      email: 'mike@autohire.ai',
      password: recruiterPassword,
      name: 'Mike Chen',
      role: 'recruiter'
    });

    console.log('✅ Users seeded');

    // Seed Jobs
    const jobs = await db.Job.bulkCreate([
      {
        title: 'Senior Full Stack Developer',
        description: 'We are looking for an experienced Full Stack Developer to join our engineering team. You will be responsible for developing and maintaining web applications using modern technologies.',
        requirements: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', '5+ years experience'],
        department: 'Engineering',
        location: 'San Francisco, CA (Hybrid)',
        salary_range: '$150,000 - $200,000',
        employment_type: 'full-time',
        status: 'active',
        created_by: recruiter.id
      },
      {
        title: 'Machine Learning Engineer',
        description: 'Join our AI team to build and deploy ML models that power our product recommendations and automation features.',
        requirements: ['Python', 'TensorFlow/PyTorch', 'MLOps', 'AWS/GCP', 'Computer Vision', '3+ years ML experience'],
        department: 'AI/ML',
        location: 'New York, NY (Remote)',
        salary_range: '$160,000 - $220,000',
        employment_type: 'full-time',
        status: 'active',
        created_by: recruiter.id
      },
      {
        title: 'Product Design Intern',
        description: 'A summer internship opportunity for aspiring product designers. Work alongside senior designers on real product features.',
        requirements: ['Figma', 'UI/UX Design', 'Prototyping', 'Design Thinking', 'Currently enrolled in design program'],
        department: 'Design',
        location: 'Austin, TX (On-site)',
        salary_range: '$30/hr',
        employment_type: 'internship',
        status: 'active',
        created_by: recruiter2.id
      }
    ]);

    console.log('✅ Jobs seeded');

    // Seed Candidates
    const candidates = await db.Candidate.bulkCreate([
      {
        name: 'Alex Rivera',
        email: 'alex.rivera@email.com',
        phone: '+1-555-0101',
        status: 'evaluated',
        applied_job_id: jobs[0].id,
        parsed_data: {
          skills: ['JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'AWS'],
          experience_years: 7,
          education: 'BS Computer Science - MIT',
          keywords: ['full-stack', 'microservices', 'agile', 'team-lead']
        }
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@email.com',
        phone: '+1-555-0102',
        status: 'interviewing',
        applied_job_id: jobs[0].id,
        parsed_data: {
          skills: ['JavaScript', 'React', 'Vue.js', 'Python', 'MongoDB', 'GraphQL'],
          experience_years: 5,
          education: 'MS Software Engineering - Stanford',
          keywords: ['frontend', 'performance', 'mentoring']
        }
      },
      {
        name: 'James Wilson',
        email: 'james.wilson@email.com',
        phone: '+1-555-0103',
        status: 'screening',
        applied_job_id: jobs[1].id,
        parsed_data: {
          skills: ['Python', 'TensorFlow', 'PyTorch', 'Computer Vision', 'NLP', 'AWS SageMaker'],
          experience_years: 4,
          education: 'PhD Machine Learning - Carnegie Mellon',
          keywords: ['deep-learning', 'research', 'MLOps']
        }
      },
      {
        name: 'Emily Chen',
        email: 'emily.chen@email.com',
        phone: '+1-555-0104',
        status: 'new',
        applied_job_id: jobs[1].id,
        parsed_data: {
          skills: ['Python', 'R', 'Scikit-learn', 'Pandas', 'SQL', 'Tableau'],
          experience_years: 3,
          education: 'MS Data Science - UC Berkeley',
          keywords: ['data-analysis', 'ML-pipelines', 'visualization']
        }
      },
      {
        name: 'Marcus Johnson',
        email: 'marcus.johnson@email.com',
        phone: '+1-555-0105',
        status: 'new',
        applied_job_id: jobs[2].id,
        parsed_data: {
          skills: ['Figma', 'Adobe XD', 'Sketch', 'HTML/CSS', 'Prototyping'],
          experience_years: 1,
          education: 'BA Graphic Design - RISD (Current)',
          keywords: ['ui-design', 'user-research', 'accessibility']
        }
      }
    ]);

    console.log('✅ Candidates seeded');

    // Seed Interviews
    const interviews = await db.Interview.bulkCreate([
      {
        candidate_id: candidates[0].id,
        job_id: jobs[0].id,
        type: 'ai-screening',
        status: 'completed',
        scheduled_at: new Date('2024-12-10T10:00:00Z'),
        started_at: new Date('2024-12-10T10:00:00Z'),
        completed_at: new Date('2024-12-10T10:45:00Z'),
        questions: [
          { text: 'Describe your experience with React and state management in large-scale applications.', category: 'technical' },
          { text: 'How do you approach designing microservices architecture?', category: 'technical' },
          { text: 'Tell us about a challenging technical problem you solved recently.', category: 'behavioral' },
          { text: 'How do you handle code reviews and mentoring junior developers?', category: 'behavioral' },
          { text: 'What is your experience with CI/CD pipelines and DevOps practices?', category: 'technical' }
        ],
        responses: [
          { question_index: 0, response: 'I have 5 years of experience with React, using Redux and React Query for state management. In my last project, I led the migration from Redux to a React Query + Context architecture which reduced boilerplate by 40% and improved performance.' },
          { question_index: 1, response: 'I follow domain-driven design principles. I identify bounded contexts, design clear API contracts, and use event-driven communication where appropriate. I have deployed multiple services using Docker and Kubernetes.' },
          { question_index: 2, response: 'We had a performance bottleneck where our API was taking 8+ seconds to respond. I implemented a caching layer with Redis, optimized database queries, and added connection pooling. Response times dropped to under 200ms.' },
          { question_index: 3, response: 'I conduct thorough code reviews focusing on architecture, readability and test coverage. I mentor two junior devs through weekly 1-on-1s and pair programming sessions.' },
          { question_index: 4, response: 'I have set up CI/CD pipelines using GitHub Actions and Jenkins. I am proficient with Docker, Kubernetes, and Terraform for infrastructure as code.' }
        ],
        current_question_index: 5
      },
      {
        candidate_id: candidates[1].id,
        job_id: jobs[0].id,
        type: 'ai-screening',
        status: 'in-progress',
        scheduled_at: new Date('2024-12-11T14:00:00Z'),
        started_at: new Date('2024-12-11T14:00:00Z'),
        questions: [
          { text: 'What frameworks and libraries are you most proficient in?', category: 'technical' },
          { text: 'How do you ensure code quality in your projects?', category: 'technical' },
          { text: 'Describe a time you had to learn a new technology quickly.', category: 'behavioral' }
        ],
        responses: [
          { question_index: 0, response: 'I am most proficient in React and Vue.js on the frontend, and Python/Flask on the backend. I also have experience with GraphQL and MongoDB.' }
        ],
        current_question_index: 1
      }
    ]);

    console.log('✅ Interviews seeded');

    // Seed Evaluations
    await db.Evaluation.create({
      interview_id: interviews[0].id,
      candidate_id: candidates[0].id,
      scores: {
        technical_skills: 9.0,
        problem_solving: 8.5,
        communication: 8.0,
        experience_relevance: 9.0,
        cultural_fit: 7.5
      },
      overall_score: 8.4,
      recommendation: 'strong-hire',
      summary: 'Alex demonstrates exceptional technical proficiency with a strong background in full-stack development. Their experience with microservices, DevOps, and team leadership aligns perfectly with the Senior Full Stack Developer role. Communication is clear and structured. Highly recommended for the next interview round.',
      strengths: [
        'Deep expertise in React ecosystem and modern JavaScript',
        'Strong systems design and architecture skills',
        'Proven track record of performance optimization',
        'Active mentoring and team leadership experience'
      ],
      weaknesses: [
        'Could explore more cloud-native patterns beyond Docker/K8s',
        'Limited mention of testing strategies and TDD practices'
      ]
    });

    console.log('✅ Evaluations seeded');
    console.log('\n🎉 Database seeded successfully!');
    console.log('\nDefault Login Credentials:');
    console.log('  Admin:     admin@autohire.ai / admin123');
    console.log('  Recruiter: recruiter@autohire.ai / recruiter123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err);
    process.exit(1);
  }
};

seed();
