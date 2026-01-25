require('dotenv').config({ path: '.env.local' });
const app = require('./api/index.js');
const PORT = 3003;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 English Fluency Tracker Backend running at http://127.0.0.1:${PORT}`);
  console.log(`📡 CORS enabled`);
});
