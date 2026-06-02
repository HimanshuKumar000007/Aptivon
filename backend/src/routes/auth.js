const express = require('express');
const router = express.Router();
const { supabase } = require('../lib/supabase');
const logger = require('../lib/logger');

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/signup
 * Create a new user via Supabase Auth.
 */
router.post('/signup', async (req, res) => {
  const { email, password, name, firstName } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address format.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  if (name !== undefined && name.trim().length === 0) {
    return res.status(400).json({ error: 'Name cannot be empty.' });
  }

  logger.info('Auth: Processing user signup', { email, name, firstName });

  const { data, error } = supabase.auth.admin
    ? await supabase.auth.admin.createUser({
        email,
        password,
        user_metadata: { name, firstName },
        email_confirm: true,
      })
    : await supabase.auth.signUp({ email, password, options: { data: { name, firstName } } });

  if (error) {
    logger.warn('Auth: Signup failed', { email, error: error.message });
    return res.status(400).json({ error: error.message });
  }

  logger.info('Auth: Signup successful', { email });
  return res.json({ user: data.user ?? data });
});

/**
 * POST /api/auth/login
 * Sign in an existing user.
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address format.' });
  }

  logger.info('Auth: Processing user login', { email });

  let signInResult = await supabase.auth.signInWithPassword({ email, password });
  let data = signInResult.data;
  let error = signInResult.error;

  if (error && error.message === 'Email not confirmed' && supabase.auth.admin) {
    logger.info('Auth: Email not confirmed on login, attempting auto-confirmation via admin API', { email });
    try {
      const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
      if (!listError && listData?.users) {
        const user = listData.users.find(u => u.email === email);
        if (user) {
          const { error: confirmError } = await supabase.auth.admin.updateUserById(user.id, { email_confirm: true });
          if (!confirmError) {
            logger.info('Auth: User email confirmed successfully on login retry', { email });
            const retryRes = await supabase.auth.signInWithPassword({ email, password });
            data = retryRes.data;
            error = retryRes.error;
          } else {
            logger.error('Auth: Failed to confirm user email on login retry', { email, error: confirmError.message });
          }
        }
      }
    } catch (err) {
      logger.error('Auth: Error during auto-confirmation on login', { error: err.message });
    }
  }

  if (error) {
    logger.warn('Auth: Login failed', { email, error: error.message });
    return res.status(401).json({ error: error.message });
  }

  logger.info('Auth: Login successful', { email });
  return res.json({
    user: data.user,
    session: data.session,
  });
});

/**
 * POST /api/auth/logout
 * Sign out the current user.
 */
router.post('/logout', async (req, res) => {
  logger.info('Auth: Processing logout request');
  const { error } = await supabase.auth.signOut();
  if (error) {
    logger.error('Auth: Logout failed', { error: error.message });
    return res.status(500).json({ error: error.message });
  }
  
  logger.info('Auth: Logout successful');
  return res.json({ message: 'Logged out successfully.' });
});

module.exports = router;
