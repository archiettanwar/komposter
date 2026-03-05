const express = require('express');
const router = express.Router();
const db = require('../db');
const { calculatePoints } = require('../services/pointsService');

/**
 * POST /webhook/verify/callback
 */
router.post('/verify/callback', async (req, res) => {
    const client = await db.pool.connect();
    try {
        const {
            log_id,
            verification_id,
            user_id,
            state,
            confidence,
            rejection_reason,
            points_awarded,
            raw_api_response,
            verified_at
        } = req.body;

        await client.query('BEGIN');

        // Update verification status
        await client.query(`
      UPDATE verification_status
      SET state = $1, 
          confidence = $2, 
          rejection_reason = $3, 
          raw_api_response = $4,
          webhook_received_at = NOW(),
          updated_at = NOW()
      WHERE id = $5
    `, [state, confidence, rejection_reason, raw_api_response, verification_id]);

        // Update compost log
        await client.query(`
      UPDATE compost_logs
      SET points_awarded = $1,
          verified_at = $2,
          updated_at = NOW()
      WHERE id = $3
    `, [points_awarded || 0, verified_at, log_id]);

        // If verified, update user totals
        if (state === 'verified') {
            const logResult = await client.query('SELECT weight_kg FROM compost_logs WHERE id = $1', [log_id]);
            const weightKg = logResult.rows[0].weight_kg;

            await client.query(`
        UPDATE users
        SET total_points = total_points + $1,
            total_weight_kg = total_weight_kg + $2,
            updated_at = NOW()
        WHERE id = $3
      `, [points_awarded, weightKg, user_id]);
        }

        await client.query('COMMIT');

        res.json({ success: true, message: 'Callback processed successfully' });
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('Error in webhook callback:', error);
        res.status(500).json({ success: false, message: 'Internal Server Error' });
    } finally {
        client.release();
    }
});

module.exports = router;
