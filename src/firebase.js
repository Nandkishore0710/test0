import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

let app;
let db;

try {
    console.log('[FIREBASE] Attempting initialization...');
    if (!firebaseConfig.apiKey) {
        console.warn('[FIREBASE] API Key is missing! Check your environment variables.');
    }
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    console.log('[FIREBASE] Successfully initialized DB for project:', firebaseConfig.projectId);
} catch (error) {
    console.error('[FIREBASE] CRITICAL INITIALIZATION ERROR:', error);
    // Even if it fails, we want to export the structure to avoid 'cannot read property of undefined' crashes
}

export { db };
