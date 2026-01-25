
const admin = require('firebase-admin');

let db;

try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    db = admin.firestore();
    console.log("🔥 Firebase initialized successfully.");
  } else {
    console.warn("⚠️ FIREBASE_SERVICE_ACCOUNT not found. Falling back to in-memory mode (data will be lost).");
  }
} catch (error) {
  console.error("❌ Firebase initialization failed:", error);
}

module.exports = { db };
