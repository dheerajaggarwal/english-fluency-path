
require('dotenv').config({ path: '.env.local' });
const { db: firestore } = require('./services/firebase');

async function makeAdmin(userId) {
  if (!firestore) {
    console.log("❌ Firestore not initialized.");
    return;
  }

  console.log(`🔍 Updating user role for: ${userId}...`);
  
  try {
    const userRef = firestore.collection('users').doc(userId);
    const doc = await userRef.get();
    
    if (!doc.exists) {
      console.log(`❌ User ${userId} does not exist in Firestore.`);
      return;
    }

    await userRef.update({ role: 'admin' });
    console.log(`✅ User ${userId} is now an admin.`);
    
    // Verify
    const updatedDoc = await userRef.get();
    console.log("Updated Role:", updatedDoc.data().role);

  } catch (error) {
    console.error("❌ Error updating user:", error);
  }
}

// IDs from db.json / debug script
const USER_ID = '3ab5kur6b'; // Dheeraj

makeAdmin(USER_ID).then(() => process.exit());
