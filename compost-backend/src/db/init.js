const fs = require('fs');
const path = require('path');
const db = require('./index');

async function initDb() {
    try {
        const schemaSql = fs.readFileSync(path.join(__dirname, '../../schema.sql'), 'utf8');
        await db.query(schemaSql);
        console.log('Database initialized successfully.');
    } catch (err) {
        console.error('Error initializing database:', err);
        process.exit(1);
    } finally {
        await db.pool.end();
    }
}

initDb();
