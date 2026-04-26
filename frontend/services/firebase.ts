import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * FIREBASE CONFIGURATION
 */
const firebaseConfig = {
  apiKey: "AIzaSyDRDXICoo12M2fffBYEqX-LYB377VATMJ4",
  authDomain: "srs-resell.firebaseapp.com",
  projectId: "srs-resell",
  storageBucket: "srs-resell.firebasestorage.app",
  messagingSenderId: "374206684254",
  appId: "1:374206684254:web:bb61a5f444960ead7fe8cf"
};

export const isFirebaseConfigured = firebaseConfig.apiKey !== "LIPEȘTE_AICI_API_KEY";

// Initialize Firebase
export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
export const auth = isFirebaseConfigured ? getAuth(app!) : null;
export const db = isFirebaseConfigured ? getFirestore(app!) : null;
