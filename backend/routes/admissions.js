const express = require('express');
const supabase = require('../db/supabase');
const authenticate = require('../middleware/auth');

const router = express.Router();

/**
 * POST /api/admissions
 * Submit a new admission inquiry (public).
 */
router.post('/', async (req, res) => {
  try {
    const {
      student_name,
      father_name,
      mother_name,
      email,
      phone,
      class_applying,
      dob,
      gender,
      address,
      previous_school,
      message,
    } = req.body;

    // --- Validation ---
    const errors = [];

    if (!student_name || !student_name.trim()) {
      errors.push('Student name is required.');
    }
    if (!father_name || !father_name.trim()) {
      errors.push("Father's name is required.");
    }
    if (!phone || !phone.trim()) {
      errors.push('Phone number is required.');
    }
    if (!class_applying || !class_applying.trim()) {
      errors.push('Class applying for is required.');
    }

    if (phone && !/^[0-9]{10}$/.test(phone.trim())) {
      errors.push('Phone number must be a valid 10-digit number.');
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.push('Please provide a valid email address.');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    // --- Insert admission ---
    const { data, error } = await supabase
      .from('admissions')
      .insert([
        {
          student_name: student_name.trim(),
          father_name: father_name.trim(),
          mother_name: mother_name?.trim() || null,
          email: email?.trim().toLowerCase() || null,
          phone: phone.trim(),
          class_applying: class_applying.trim(),
          dob: dob || null,
          gender: gender?.trim() || null,
          address: address?.trim() || null,
          previous_school: previous_school?.trim() || null,
          message: message?.trim() || null,
          status: 'pending',
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Admission insert error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to submit admission inquiry.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Admission inquiry submitted successfully.',
      data,
    });
  } catch (error) {
    console.error('Admission POST error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

/**
 * GET /api/admissions
 * Get all admissions (protected). Supports ?status= query filter.
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const { status } = req.query;

    let query = supabase
      .from('admissions')
      .select('*')
      .order('created_at', { ascending: false });

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Admissions fetch error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch admissions.',
      });
    }

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error('Admissions GET error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

/**
 * PATCH /api/admissions/:id
 * Update admission status (protected).
 */
router.patch('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required.',
      });
    }

    const validStatuses = ['pending', 'reviewed', 'accepted', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const { data, error } = await supabase
      .from('admissions')
      .update({ status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Admission update error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to update admission status.',
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Admission not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Admission status updated successfully.',
      data,
    });
  } catch (error) {
    console.error('Admission PATCH error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

module.exports = router;
