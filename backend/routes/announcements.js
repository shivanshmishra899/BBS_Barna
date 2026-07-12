const express = require('express');
const supabase = require('../db/supabase');
const authenticate = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/announcements
 * Get all active announcements (public). Ordered by created_at desc.
 */
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Announcements fetch error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch announcements.',
      });
    }

    return res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error('Announcements GET error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

/**
 * POST /api/announcements
 * Create a new announcement (protected).
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const { title, content, category, is_active } = req.body;

    // --- Validation ---
    const errors = [];

    if (!title || !title.trim()) {
      errors.push('Title is required.');
    }
    if (!content || !content.trim()) {
      errors.push('Content is required.');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors,
      });
    }

    const { data, error } = await supabase
      .from('announcements')
      .insert([
        {
          title: title.trim(),
          content: content.trim(),
          category: category?.trim() || 'general',
          is_active: is_active !== undefined ? is_active : true,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error('Announcement insert error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to create announcement.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Announcement created successfully.',
      data,
    });
  } catch (error) {
    console.error('Announcement POST error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

/**
 * PUT /api/announcements/:id
 * Update an announcement (protected).
 */
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, category, is_active } = req.body;

    // --- Build update object (only include provided fields) ---
    const updateData = { updated_at: new Date().toISOString() };

    if (title !== undefined) updateData.title = title.trim();
    if (content !== undefined) updateData.content = content.trim();
    if (category !== undefined) updateData.category = category.trim();
    if (is_active !== undefined) updateData.is_active = is_active;

    // Ensure at least title or content has a value if provided
    if (title !== undefined && !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title cannot be empty.',
      });
    }
    if (content !== undefined && !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Content cannot be empty.',
      });
    }

    const { data, error } = await supabase
      .from('announcements')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Announcement update error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to update announcement.',
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Announcement updated successfully.',
      data,
    });
  } catch (error) {
    console.error('Announcement PUT error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

/**
 * DELETE /api/announcements/:id
 * Delete an announcement (protected).
 */
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const { data, error } = await supabase
      .from('announcements')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Announcement delete error:', error.message);
      return res.status(500).json({
        success: false,
        message: 'Failed to delete announcement.',
      });
    }

    if (!data) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Announcement deleted successfully.',
    });
  } catch (error) {
    console.error('Announcement DELETE error:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    });
  }
});

module.exports = router;
