require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const rawTursoUrl = process.env.TURSO_DATABASE_URL || '';
const TURSO_DB_URL = rawTursoUrl
    ? rawTursoUrl.replace('libsql://', 'https://')
    : null;
const TURSO_AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN || null;

// Serve static files from the root directory
app.use(express.static(path.join(__dirname)));

// Explicitly serve the main HTML for the root path
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API endpoint to fetch events with their images
app.get('/api/events', async (req, res) => {
    try {
        if (!TURSO_DB_URL || !TURSO_AUTH_TOKEN) {
            console.error('Turso environment variables are missing.');
            return res.status(500).json({
                error: 'Database configuration is missing on the server.',
            });
        }

        const response = await fetch(`${TURSO_DB_URL}/v2/pipeline`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${TURSO_AUTH_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                requests: [
                    {
                        type: 'execute',
                        stmt: {
                            sql: "SELECT e.id, e.event_name, e.event_description, e.event_date, e.status, ei.image_data, ei.image_name, ei.image_order FROM events e LEFT JOIN event_images ei ON e.id = ei.event_id WHERE e.status = 'active' ORDER BY e.event_date DESC, ei.image_order ASC"
                        }
                    },
                    { type: 'close' }
                ]
            })
        });

        const data = await response.json();

        if (data.results && data.results[0] && data.results[0].type === 'ok') {
            const result = data.results[0].response.result;
            const cols = result.cols.map(c => c.name);
            const rows = result.rows.map(row =>
                Object.fromEntries(row.map((cell, i) => [cols[i], cell.value]))
            );

            // Group images by event
            const eventsMap = new Map();
            for (const row of rows) {
                if (!eventsMap.has(row.id)) {
                    eventsMap.set(row.id, {
                        id: row.id,
                        event_name: row.event_name,
                        event_description: row.event_description,
                        event_date: row.event_date,
                        status: row.status,
                        images: []
                    });
                }
                if (row.image_data) {
                    eventsMap.get(row.id).images.push({
                        image_data: row.image_data,
                        image_name: row.image_name || '',
                        image_order: row.image_order || 0
                    });
                }
            }

            res.json({ events: Array.from(eventsMap.values()) });
        } else {
            res.json({ events: [] });
        }
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
