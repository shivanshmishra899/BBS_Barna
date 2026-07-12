const express = require('express');
const supabase = require('../db/supabase');
const authenticate = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/contact
 * Submit a contact message (public).
 */
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // --- Validation ---
    const errors = [];

    if (!name || !name.trim()) {
      errors.push('Name is required.');
    }
    if (!subject || !subject.trim()) {
      errors.push('Subject is required.');
    }
    if (!message || !message.trim()) {
      errors.push('Message is required.');
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.push('Please provide a valid email address.');
    }

    if (phone && !/^[0-9]{10}$/.test(phone.trim())) {
      errors.push('Phone number must be a valid 10-digit number.');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    // --- Insert contact message ---
    const { data, error } = await supabase
      .from('contact_messages')
      .insert([
        {
          name: name.trim(),
          email: email?.trim().toLowerCase() || null,
          phone: phone?.trim() || null,
          subject: subject.trim(),
          message: message.trim(),
          is_read: false,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Contact insert error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to submit contact message.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Contact message submitted successfully.',
      data,
    });
  } catch (error) {
    console.error('Contact POST error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

/**
 * GET /api/contact
 * Get all contact messages (protected).
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Contact fetch error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch contact messages.',
      });
    }

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error('Contact GET error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

/**
 * PATCH /api/contact/:id/read
 * Mark a contact message as read (protected).
 */
router.patch('/:id/read', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('contact_messages')
      .update({ is_read: true })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Contact read update error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to mark message as read.',
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Contact message not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Message marked as read.',
      data,
    });
  } catch (error) {
    console.error('Contact PATCH error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

module.exports = router;
