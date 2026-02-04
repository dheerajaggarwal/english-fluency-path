
require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');
const { db: firestore } = require('./services/firebase');

async function migrateUsers() {
  if (!firestore) {
    console.log("❌ Firestore not initialized.");
    return;
  }

  const dbPath = path.join(__dirname, 'db.json');
  const dbData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));

  console.log("🚀 Migrating users (excluding heavy audio data)...");
  
  try {
    for (const [userId, userData] of Object.entries(dbData.users)) {
      // Create a shallow copy to modify
      const userToSave = { ...userData };
      
      // Clear audioEntries to avoid size limits/invalid data during migration
      // We can log the count to know what we skipped
      if (userToSave.audioEntries && userToSave.audioEntries.length > 0) {
        console.warn(`⚠️ Skipping ${userToSave.audioEntries.length} audio entries for user ${userId} to ensure migration.`);
        userToSave.audioEntries = []; 
      }

      await firestore.collection('users').doc(userId).set(userToSave);
      console.log(`✅ Migrated user: ${userId}`);
    }
    console.log("🎉 User migration complete!");

  } catch (error) {
    console.error("❌ Migration failed:", error);
  }
}

migrateUsers().then(() => process.exit());
