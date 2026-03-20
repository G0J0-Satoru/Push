module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const rawTursoUrl =
    process.env.TURSO_DATABASE_URL ||
    process.env.TURSO_DB_URL ||
    process.env.TURSO_URL ||
    '';
  const tursoDbUrl = rawTursoUrl
    ? rawTursoUrl.replace('libsql://', 'https://')
    : null;
  const tursoAuthToken =
    process.env.TURSO_AUTH_TOKEN || process.env.TURSO_TOKEN || null;

  if (!tursoDbUrl || !tursoAuthToken) {
    return res.status(500).json({
      events: [],
      error:
        'Missing Turso env vars. Set TURSO_DATABASE_URL (or TURSO_DB_URL) and TURSO_AUTH_TOKEN in Vercel.',
    });
  }

  async function executeQuery(sql) {
    const response = await fetch(`${tursoDbUrl}/v2/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tursoAuthToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            type: 'execute',
            stmt: { sql },
          },
          { type: 'close' },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Turso HTTP ${response.status}`);
    }

    const data = await response.json();
    const resultNode = data && data.results && data.results[0];

    if (!resultNode || resultNode.type !== 'ok') {
      const message =
        (resultNode && resultNode.error && resultNode.error.message) ||
        'Turso query failed';
      throw new Error(message);
    }

    const result = resultNode.response && resultNode.response.result;
    const cols = (result && result.cols ? result.cols : []).map((c) => c.name);
    const rows = (result && result.rows ? result.rows : []).map((row) =>
      Object.fromEntries(row.map((cell, i) => [cols[i], cell ? cell.value : null]))
    );

    return rows;
  }

  function normalizeEventRow(row) {
    return {
      id: row.id || row.event_id || row.uuid,
      event_name: row.event_name || row.title || row.name || 'Untitled Event',
      event_description:
        row.event_description || row.description || row.content || '',
      event_date: row.event_date || row.date || row.created_at || null,
      status: row.status || null,
      image_data: row.image_data || null,
      image_name: row.image_name || '',
      image_order: row.image_order || 0,
    };
  }

  try {
    const queries = [
      "SELECT e.id, e.event_name, e.event_description, e.event_date, e.status, ei.image_data, ei.image_name, ei.image_order FROM events e LEFT JOIN event_images ei ON e.id = ei.event_id WHERE e.status = 'active' ORDER BY e.event_date DESC, ei.image_order ASC",
      "SELECT e.id, e.event_name, e.event_description, e.event_date, e.status, ei.image_data, ei.image_name, ei.image_order FROM events e LEFT JOIN event_images ei ON e.id = ei.event_id WHERE lower(coalesce(e.status,'')) = 'active' ORDER BY e.event_date DESC, ei.image_order ASC",
      'SELECT e.id, e.event_name, e.event_description, e.event_date, e.status, ei.image_data, ei.image_name, ei.image_order FROM events e LEFT JOIN event_images ei ON e.id = ei.event_id ORDER BY e.event_date DESC, ei.image_order ASC',
      'SELECT e.id, e.event_name, e.event_description, e.event_date, e.status, NULL AS image_data, NULL AS image_name, 0 AS image_order FROM events e ORDER BY e.event_date DESC',
    ];

    let rows = [];
    let lastError = null;

    for (const sql of queries) {
      try {
        rows = await executeQuery(sql);
        if (rows.length > 0) {
          break;
        }
      } catch (error) {
        lastError = error;
      }
    }

    if (rows.length === 0 && lastError) {
      return res.status(500).json({
        events: [],
        error: `Unable to query events from Turso: ${lastError.message}`,
      });
    }

    const eventsMap = new Map();

    for (const rawRow of rows) {
      const row = normalizeEventRow(rawRow);
      if (!row.id) {
        continue;
      }

      if (!eventsMap.has(row.id)) {
        eventsMap.set(row.id, {
          id: row.id,
          event_name: row.event_name,
          event_description: row.event_description,
          event_date: row.event_date,
          status: row.status,
          images: [],
        });
      }

      if (row.image_data) {
        eventsMap.get(row.id).images.push({
          image_data: row.image_data,
          image_name: row.image_name,
          image_order: row.image_order,
        });
      }
    }

    return res.status(200).json({ events: Array.from(eventsMap.values()) });
  } catch (error) {
    return res.status(500).json({
      events: [],
      error: `Failed to fetch events: ${error.message}`,
    });
  }
};
