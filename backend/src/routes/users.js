const express = require('express');
const router = express.Router();
const { supabase } = require('../lib/supabase');
const logger = require('../lib/logger');

/**
 * Middleware: verify Supabase JWT from Authorization header.
 * Attaches req.user on success.
 */
async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    logger.warn('Auth Middleware: Missing or invalid authorization header');
    return res.status(401).json({ error: 'Missing or invalid Authorization header.' });
  }

  const token = authHeader.split(' ')[1];
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) {
    logger.warn('Auth Middleware: Invalid token verification', { error: error?.message });
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }

  req.user = data.user;
  next();
}

/**
 * GET /api/users/me
 * Returns the current user's profile from the `profiles` table.
 */
router.get('/me', requireAuth, async (req, res) => {
  logger.info('Users: Fetching profile data', { userId: req.user.id });
  
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', req.user.id)
    .single();

  if (error) {
    logger.warn('Users: Profile not found', { userId: req.user.id, error: error.message });
    return res.status(404).json({ error: 'Profile not found.' });
  }
  return res.json({ profile: data });
});

/**
 * PATCH /api/users/me
 * Update the current user's profile.
 * Body: partial profile fields (name, ged_score, streak, etc.)
 */
router.patch('/me', requireAuth, async (req, res) => {
  const allowed = ['name', 'ged_score', 'streak', 'plan', 'subjects'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: 'No valid fields to update.' });
  }

  if (updates.name !== undefined && updates.name.trim().length === 0) {
    return res.status(400).json({ error: 'Name cannot be empty.' });
  }

  logger.info('Users: Updating profile fields', { userId: req.user.id, fields: Object.keys(updates) });

  const { data, error } = await supabase
    .from('profiles')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', req.user.id)
    .select()
    .single();

  if (error) {
    logger.error('Users: Failed to update profile', { userId: req.user.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }

  // Clear old roadmap nodes to trigger dynamic regeneration on next load
  if (updates.plan || updates.subjects) {
    try {
      await supabase
        .from('roadmap_nodes')
        .delete()
        .eq('user_id', req.user.id);
      logger.info('Users: Cleared old roadmap nodes for regeneration', { userId: req.user.id });
    } catch (rmErr) {
      logger.error('Users: Failed to clear old roadmap nodes', { userId: req.user.id, error: rmErr.message });
    }
  }

  return res.json({ profile: data });
});

/**
 * GET /api/users/me/progress
 * Returns quiz/diagnostic progress records for the current user.
 */
router.get('/me/progress', requireAuth, async (req, res) => {
  logger.info('Users: Loading progress records', { userId: req.user.id });
  
  const { data, error } = await supabase
    .from('progress')
    .select('*')
    .eq('user_id', req.user.id)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    logger.error('Users: Failed to load progress records', { userId: req.user.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }
  return res.json({ progress: data });
});

/**
 * POST /api/users/me/progress
 * Save a new progress record (quiz attempt, diagnostic result, etc.)
 * Body: { subject, score, topic, type }
 */
router.post('/me/progress', requireAuth, async (req, res) => {
  const { subject, score, topic, type } = req.body;

  if (!subject || score === undefined) {
    return res.status(400).json({ error: 'subject and score are required.' });
  }

  const numericScore = Number(score);
  if (isNaN(numericScore) || numericScore < 0 || numericScore > 100) {
    return res.status(400).json({ error: 'score must be a valid number between 0 and 100.' });
  }

  const allowedTypes = ['quiz', 'diagnostic', 'mission'];
  if (type && !allowedTypes.includes(type)) {
    return res.status(400).json({ error: `type must be one of: ${allowedTypes.join(', ')}` });
  }

  logger.info('Users: Logging new progress event', { 
    userId: req.user.id, 
    subject, 
    score: numericScore, 
    topic, 
    type: type ?? 'quiz' 
  });

  const { data, error } = await supabase
    .from('progress')
    .insert({
      user_id: req.user.id,
      subject,
      score: numericScore,
      topic: topic ?? null,
      type: type ?? 'quiz',
      created_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    logger.error('Users: Failed to insert progress record', { userId: req.user.id, error: error.message });
    return res.status(500).json({ error: error.message });
  }

  // Advance roadmap if completing a mission
  if (type === 'mission' && topic) {
    try {
      const { data: nodeData, error: nodeError } = await supabase
        .from('roadmap_nodes')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString()
        })
        .eq('user_id', req.user.id)
        .eq('topic', topic)
        .select()
        .single();

      if (!nodeError && nodeData) {
        const nextPos = nodeData.position + 1;
        await supabase
          .from('roadmap_nodes')
          .update({
            status: 'current',
            unlocked_at: new Date().toISOString()
          })
          .eq('user_id', req.user.id)
          .eq('position', nextPos);
      }
    } catch (rmErr) {
      logger.error('Users: Failed to auto-advance roadmap', { userId: req.user.id, error: rmErr.message });
    }
  }

  return res.status(201).json({ progress: data });
});

/**
 * GET /api/users/me/roadmap
 * Returns the user's custom study roadmap. Generates one if it doesn't exist yet.
 */
router.get('/me/roadmap', requireAuth, async (req, res) => {
  logger.info('Users: Loading roadmap nodes', { userId: req.user.id });

  try {
    const { data: nodes, error } = await supabase
      .from('roadmap_nodes')
      .select('*')
      .eq('user_id', req.user.id)
      .order('position', { ascending: true });

    if (error) {
      logger.error('Users: Failed to fetch roadmap nodes', { userId: req.user.id, error: error.message });
      return res.status(500).json({ error: error.message });
    }

    if (nodes && nodes.length > 0) {
      return res.json({ roadmap: nodes });
    }

    // Roadmap is empty: generate a default one based on user's profile
    logger.info('Users: Roadmap is empty. Generating dynamically from onboarding...', { userId: req.user.id });

    // Fetch user profile plan and subjects
    const { data: profile, error: profError } = await supabase
      .from('profiles')
      .select('plan, subjects')
      .eq('id', req.user.id)
      .single();

    if (profError || !profile) {
      logger.warn('Users: Could not fetch profile to generate roadmap, generating fallback...', { userId: req.user.id });
    }

    const subjects = profile?.subjects || ['math'];
    const plan = profile?.plan;

    let level = 'intermediate';
    let time = '30_min';
    let struggle = 'dont_know_start';
    if (plan) {
      try {
        const planObj = typeof plan === 'string' ? JSON.parse(plan) : plan;
        level = planObj.level || level;
        time = planObj.time || time;
        struggle = planObj.struggle || struggle;
      } catch (e) {
        logger.warn("Failed to parse user plan JSON on roadmap generation:", e);
      }
    }

    const subjectsArray = Array.isArray(subjects) && subjects.length > 0 ? subjects : ['math'];

    const subjectDisplayNames = {
      math: 'Math',
      reading: 'Reading',
      science: 'Science',
      social: 'Social Studies'
    };

    const topicsMap = {
      math: {
        beginner: ['Math Intro', 'Fractions & Decimals', 'Percentages & Ratios', 'Coordinate Planes', 'Basic Geometry'],
        intermediate: ['Algebra Basics', 'Linear Equations', 'Slope & Functions', 'Systems of Equations', 'Coordinate Geometry'],
        advanced: ['Quadratic Equations', 'Algebraic Word Problems', 'Functions Graphing', 'Data & Probability', 'Math Practice Exam']
      },
      reading: {
        beginner: ['Reading Intro', 'Main Idea Finder', 'Vocabulary in Context', 'Sentence Corrections', 'Fact vs Opinion'],
        intermediate: ['Passage Inference', 'Author Purpose Analysis', 'Grammar Foundations', 'Sentence Splicing', 'Comparative Texts'],
        advanced: ['Evaluating Arguments', 'Extended Response Writing', 'Complex Text Analysis', 'Editing & Syntax', 'Reading Practice Exam']
      },
      science: {
        beginner: ['Science Method Intro', 'Reading Data Tables', 'Identifying Variables', 'Hypothesis Testing', 'Science Inquiry'],
        intermediate: ['Data Trends Graphing', 'Cell Biology Basics', 'Genetics & Punnett Squares', 'Chemical Equations', 'Energy Transfer'],
        advanced: ['Evaluating Scientific Claims', 'Physics & Motion Formulas', 'Experimental Design', 'Science Passage Inferences', 'Science Practice Exam']
      },
      social: {
        beginner: ['Social Studies Intro', 'Timeline Analysis', 'Primary Sources', 'Civics Basics', 'Geography & Map Reading'],
        intermediate: ['Constitutional Principles', 'Branches of Government', 'Supply & Demand Economics', 'Landmark Documents', 'Historical Timelines'],
        advanced: ['Landmark Supreme Court Cases', 'Evaluating Historical Arguments', 'Political Cartoon Analysis', 'Electoral Systems', 'Social Studies Exam']
      }
    };

    // Calculate time duration and xp rewards
    let estimatedMinutes = 30;
    let xpReward = 50;
    if (time === '15_min') {
      estimatedMinutes = 15;
      xpReward = 20;
    } else if (time === '30_min') {
      estimatedMinutes = 30;
      xpReward = 50;
    } else if (time === '1_hour') {
      estimatedMinutes = 60;
      xpReward = 100;
    } else if (time === 'flexible') {
      estimatedMinutes = 20;
      xpReward = 35;
    }

    const newNodes = [];
    const totalPositions = 5;

    for (let i = 0; i < totalPositions; i++) {
      const subjKey = subjectsArray[i % subjectsArray.length] || 'math';
      const subjectName = subjectDisplayNames[subjKey] || 'Math';
      
      const topicsList = topicsMap[subjKey]?.[level] || topicsMap.math.intermediate;
      const topic = topicsList[i % topicsList.length] || `Topic ${i + 1}`;

      let sessionType = (i === 0 || i === 4) ? 'review' : 'drill';

      let roadblockDetail = '';
      if (struggle === 'struggle_math') roadblockDetail = ' Lays down core foundations to bypass math anxiety.';
      else if (struggle === 'run_out_time') roadblockDetail = ' Integrates pacing indicators to help you beat the clock.';
      else if (struggle === 'lose_motivation') roadblockDetail = ' A short, bite-sized mission to build habit consistency.';
      else if (struggle === 'dont_know_start') roadblockDetail = ' Simple starting point to give you immediate direction.';
      else if (struggle === 'failed_before') roadblockDetail = ' Focused on key concepts commonly tested on the exam.';
      else if (struggle === 'forget_learn') roadblockDetail = ' Emphasizes review nodes to lock in concepts permanently.';

      const isPrimary = (subjKey === subjectsArray[0]);
      const reason = (isPrimary 
        ? `Primary focus area in ${subjectName} to build score gains.` 
        : `Supporting module in ${subjectName} to round out your skills.`) + roadblockDetail;

      newNodes.push({
        user_id: req.user.id,
        position: i + 1,
        subject: subjectName,
        topic,
        session_type: sessionType,
        status: i === 0 ? 'current' : 'locked',
        estimated_minutes: estimatedMinutes,
        xp_reward: xpReward,
        points_gain: i === 0 ? 2 : 1,
        reason,
        created_at: new Date().toISOString()
      });
    }

    const { data: insertedNodes, error: insertError } = await supabase
      .from('roadmap_nodes')
      .insert(newNodes)
      .select();

    if (insertError) {
      logger.error('Users: Failed to insert generated roadmap', { userId: req.user.id, error: insertError.message });
      return res.status(500).json({ error: insertError.message });
    }

    logger.info('Users: Dynamic roadmap generated and saved successfully', { userId: req.user.id });
    return res.json({ roadmap: insertedNodes });

  } catch (err) {
    logger.error('Users: Roadmap handler exception', { userId: req.user.id, error: err.message });
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * GET /api/users/me/question-attempts
 * Returns the history of question attempts for the user.
 */
router.get('/me/question-attempts', requireAuth, async (req, res) => {
  logger.info('Users: Loading question attempts', { userId: req.user.id });

  try {
    const { data: attempts, error } = await supabase
      .from('question_attempts')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      logger.error('Users: Failed to load question attempts', { userId: req.user.id, error: error.message });
      return res.status(500).json({ error: error.message });
    }

    return res.json({ attempts });
  } catch (err) {
    logger.error('Users: Question attempts getter exception', { userId: req.user.id, error: err.message });
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

/**
 * POST /api/users/me/question-attempts
 * Log a new question attempt.
 */
router.post('/me/question-attempts', requireAuth, async (req, res) => {
  const { 
    question_id, 
    subject, 
    topic, 
    difficulty, 
    selected_answer, 
    correct_answer, 
    is_correct, 
    confidence, 
    time_spent_seconds 
  } = req.body;

  if (!question_id || !subject || !topic) {
    return res.status(400).json({ error: 'question_id, subject, and topic are required.' });
  }

  logger.info('Users: Logging new question attempt', { 
    userId: req.user.id, 
    question_id, 
    subject, 
    is_correct 
  });

  try {
    const { data, error } = await supabase
      .from('question_attempts')
      .insert({
        user_id: req.user.id,
        question_id,
        subject,
        topic,
        difficulty: difficulty || 'medium',
        selected_answer: selected_answer || '',
        correct_answer: correct_answer || '',
        is_correct: !!is_correct,
        confidence: confidence || 'medium',
        time_spent_seconds: Number(time_spent_seconds) || 0,
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      logger.error('Users: Failed to insert question attempt record', { userId: req.user.id, error: error.message });
      return res.status(500).json({ error: error.message });
    }

    return res.status(201).json({ attempt: data });
  } catch (err) {
    logger.error('Users: Question attempt logging exception', { userId: req.user.id, error: err.message });
    return res.status(500).json({ error: 'Internal server error.' });
  }
});

module.exports = router;
