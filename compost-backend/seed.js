const db = require('./src/db');

async function seed() {
    try {
        const userId = 'a3b8d1b6-0b3b-4b1a-9c1a-1a2b3c4d5e6f';
        const checkUser = await db.query('SELECT id FROM users WHERE id = $1', [userId]);

        if (checkUser.rows.length === 0) {
            await db.query(
                'INSERT INTO users (id, email, display_name) VALUES ($1, $2, $3)',
                [userId, 'tester@example.com', 'Ghost User']
            );
            console.log('Test user created successfully.');
        } else {
            console.log('Test user already exists.');
        }
        process.exit(0);
    } catch (err) {
        console.error('Seeding failed:', err);
        process.exit(1);
    }
}

seed();
