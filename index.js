import express from 'express';
import api from 'api';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

const app = express();

// Render קובע את הפורט דרך משתנה הסביבה PORT. לוקלית נשתמש ב-3000
const PORT = process.env.PORT || 3000;

// ה-API Key של Render נשמר כמשתנה סביבה ולא בקוד, כדי שלא יעלה ל-GitHub
// (לוקלית - בקובץ .env, ב-Render - בלשונית Environment)
const RENDER_API_KEY = process.env.RENDER_API_KEY;

// יצירת ה-SDK של Render באמצעות הפקג' api (כמו בקוד שנוצר בתיעוד של Render API).
// הגדרת ה-endpoint (Services -> List Services) נטענת מהקובץ render-api.json
const sdk = api(require('./render-api.json'));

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
    sdk.auth(RENDER_API_KEY);
    const { data } = await sdk.listServices({ includePreviews: 'true', limit: '100' });

    // Render מחזיר מערך של { cursor, service } - נחזיר רק את ה-service עצמו
    res.json(data.map(item => item.service));
  } catch (err) {
    console.error(err.status, err.message);
    res.status(err.status || 500).json({ error: err.data || err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
