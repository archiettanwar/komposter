const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const path = require('path');

async function testSubmission() {
    try {
        const formData = new FormData();
        const imagePath = path.join(__dirname, 'real_compost.jpg');

        if (!fs.existsSync(imagePath)) {
            console.error('Test image not found at', imagePath);
            process.exit(1);
        }

        formData.append('image', fs.createReadStream(imagePath));
        formData.append('weight_kg', '5.5');
        formData.append('user_id', 'a3b8d1b6-0b3b-4b1a-9c1a-1a2b3c4d5e6f');

        console.log('Sending test submission to http://localhost:3001/api/compost/submit...');
        const response = await axios.post('http://localhost:3001/api/compost/submit', formData, {
            headers: formData.getHeaders(),
        });

        console.log('Success!', response.status, response.data);
    } catch (error) {
        if (error.response) {
            console.error('Error Status:', error.response.status);
            console.error('Error Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('Error:', error.message);
        }
    }
}

testSubmission();
