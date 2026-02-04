
require('dotenv').config({ path: '.env.local' });
const { db: firestore } = require('./services/firebase');

async function checkUser() {
  if (!firestore) {
    console.log("❌ Firestore not initialized.");
    return;
  }

  const userId = '3ab5kur6b'; // Dheeraj's ID
  console.log(`🔍 Checking Firestore data for user: ${userId}...`);
  
  try {
    const doc = await firestore.collection('users').doc(userId).get();
    if (!doc.exists) {
      console.log("❌ User document does not exist in Firestore.");
    } else {
      console.log("✅ User document found:");
      console.log(JSON.stringify(doc.data(), null, 2));
    }

    const contentDoc = await firestore.collection('global').doc('content').get();
    if (contentDoc.exists) {
        console.log("✅ Global Content found. Categories:");
        contentDoc.data().categories.forEach(c => console.log(`- ${c.name} (${c.type})`));
    }

  } catch (error) {
    console.error("❌ Error fetching data:", error);
  }
}

checkUser().then(() => process.exit());
