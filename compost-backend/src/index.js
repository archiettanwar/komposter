const express = require('express');
const path = require('path');
const cors = require('cors');
require('dotenv').config();

const compostRoutes = require('./routes/compost');
const webhookRoutes = require('./routes/webhook');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/compost', compostRoutes);
app.use('/webhook', webhookRoutes);

// Root route for sanity check
app.get('/', (req, res) => {
    res.json({ message: 'Compost Tracker Backend API is running' });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
