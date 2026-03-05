const express = require('express');
const router = express.Router();
const db = require('../db');
const upload = require('../middleware/upload');
const { sendVerificationRequest } = require('../services/webhookService');
const { v4: uuidv4 } = require('uuid');

/**
 * 1. POST /api/compost/submit
 */
router.post('/submit', upload.single('image'), async (req, res) => {
    try {
        const { weight_kg, user_id } = req.body;

        if (!req.file || !weight_kg || !user_id) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_PAYLOAD',
                    message: 'weight_kg must be a positive number and image is required.'
                }
            });
        }

        const logId = uuidv4();
        const verificationId = uuidv4();
        const baseUrl = process.env.BACKEND_URL || `http://localhost:${process.env.PORT || 3001}`;
        const imageUrl = `${baseUrl}/uploads/${req.file.filename}`;
        const imageKey = req.file.filename;

        // Create compost log
        await db.query(`
      INSERT INTO compost_logs (id, user_id, image_url, image_key, weight_kg)
      VALUES ($1, $2, $3, $4, $5)
    `, [logId, user_id, imageUrl, imageKey, weight_kg]);

        // Create verification status record
        await db.query(`
      INSERT INTO verification_status (id, log_id, state)
      VALUES ($1, $2, 'pending')
    `, [verificationId, logId]);

        // Async trigger n8n
        sendVerificationRequest({
            event: 'compost.submitted',
            log_id: logId,
            verification_id: verificationId,
            user_id: user_id,
            image_url: imageUrl,
            weight_kg: weight_kg,
            submitted_at: new Date().toISOString()
        }, req.file.path);

        return res.status(202).json({
            success: true,
            data: {
                log_id: logId,
                user_id: user_id,
                image_url: imageUrl,
                weight_kg: parseFloat(weight_kg),
                points_awarded: 0,
                verification: {
                    state: 'pending',
                    verification_id: verificationId
                },
                submitted_at: new Date().toISOString()
            },
            message: 'Submission received. Verification is in progress.'
        });

    } catch (error) {
        console.error('Error in /submit:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
});

/**
 * 2. GET /api/leaderboard
 */
router.get('/leaderboard', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 25;
        const offset = parseInt(req.query.offset) || 0;

        const result = await db.query(`
      SELECT 
        id as user_id,
        display_name,
        avatar_url,
        total_points,
        total_weight_kg,
        (SELECT COUNT(*) FROM compost_logs cl 
         JOIN verification_status vs ON cl.id = vs.log_id 
         WHERE cl.user_id = users.id AND vs.state = 'verified') as verified_submissions
      FROM users
      ORDER BY total_points DESC
      LIMIT $1 OFFSET $2
    `, [Math.min(limit, 100), offset]);

        const countResult = await db.query('SELECT COUNT(*) FROM users');
        const total = parseInt(countResult.rows[0].count);

        const leaderboard = result.rows.map((row, index) => ({
            rank: offset + index + 1,
            ...row,
            verified_submissions: parseInt(row.verified_submissions)
        }));

        res.json({
            success: true,
            data: {
                leaderboard,
                pagination: {
                    total,
                    limit,
                    offset
                }
            }
        });

    } catch (error) {
        console.error('Error in /leaderboard:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
});

module.exports = router;
