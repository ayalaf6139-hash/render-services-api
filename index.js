import express from 'express';

const app = express();

// Render קובע את הפורט דרך משתנה הסביבה PORT. לוקלית נשתמש ב-3000
const PORT = process.env.PORT || 3000;

// ה-API Key של Render נשמר כמשתנה סביבה ולא בקוד, כדי שלא יעלה ל-GitHub
// (לוקלית - בקובץ .env, ב-Render - בלשונית Environment)
const RENDER_API_KEY = process.env.RENDER_API_KEY;

app.get('/', (req, res) => {
  res.json({ message: 'Render Services API', endpoints: ['GET /services'] });
});

// מחזיר את רשימת האפליקציות (services) שמותקנות בחשבון ה-Render שלי
// לפי התיעוד: Services -> List Services  (GET https://api.render.com/v1/services)
app.get('/services', async (req, res) => {
  if (!RENDER_API_KEY) {
    return res.status(500).json({ error: 'RENDER_API_KEY is not defined' });
  }

  try {
    const response = await fetch('https://api.render.com/v1/services?limit=100', {
      headers: {
        accept: 'application/json',
        authorization: `Bearer ${RENDER_API_KEY}`,
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ error: await response.text() });
    }

    // Render מחזיר מערך של { cursor, service } - נחזיר רק את ה-service עצמו
    const data = await response.json();
    res.json(data.map(item => item.service));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
