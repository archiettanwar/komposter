const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function sendVerificationRequest(payload, imagePath) {
    try {
        const form = new FormData();

        // Add all JSON fields to the form
        Object.keys(payload).forEach(key => {
            form.append(key, payload[key]);
        });
        form.append('callback_url', process.env.CALLBACK_URL);

        // Add the binary image file as 'image0' (n8n expectation)
        if (imagePath) {
            const absolutePath = path.resolve(imagePath);
            if (fs.existsSync(absolutePath)) {
                console.log('Attaching binary image to n8n request from:', absolutePath);
                form.append('image0', fs.createReadStream(absolutePath));
            } else {
                console.warn('Image file NOT found at:', absolutePath);
            }
        }

        console.log('Sending multipart/form-data to n8n URL:', process.env.N8N_WEBHOOK_URL);
        const response = await axios.post(process.env.N8N_WEBHOOK_URL, form, {
            headers: {
                ...form.getHeaders(),
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error sending webhook to n8n:', error.response?.data || error.message);
        return { error: error.message };
    }
}

module.exports = {
    sendVerificationRequest,
};
