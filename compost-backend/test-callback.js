const axios = require('axios');

async function testCallback() {
    try {
        // Get the latest pending submission
        const db = require('./src/db'); // Using relative path since it's in c:\Exp_1\compost-backend
        const res = await db.query('SELECT cl.id as log_id, vs.id as verification_id, cl.user_id FROM compost_logs cl JOIN verification_status vs ON cl.id = vs.log_id WHERE vs.state = \'pending\' LIMIT 1');

        if (res.rows.length === 0) {
            console.log('No pending submissions found.');
            process.exit(0);
        }

        const { log_id, verification_id, user_id } = res.rows[0];

        const payload = {
            log_id,
            verification_id,
            user_id,
            state: 'verified',
            confidence: 0.95,
            points_awarded: 50,
            verified_at: new Date().toISOString(),
            raw_api_response: { message: 'Mocked verification' }
        };

        console.log('Sending mock callback to http://localhost:3001/webhook/verify/callback...');
        const response = await axios.post('http://localhost:3001/webhook/verify/callback', payload);

        console.log('Success!', response.status, response.data);
        process.exit(0);
    } catch (error) {
        if (error.response) {
            console.error('Error Status:', error.response.status);
            console.error('Error Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
        process.exit(1);
    }
}

testCallback();
