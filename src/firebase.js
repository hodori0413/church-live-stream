import { initializeApp } from "firebase/app";
import { getDatabase, ref, onValue, set, onDisconnect, remove } from "firebase/database";

const firebaseConfig = {
  // TODO: 실제 Firebase 설정으로 변경해야 합니다.
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  databaseURL: "YOUR_DATABASE_URL",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const isConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

const app = isConfigured ? initializeApp(firebaseConfig) : null;
const db = isConfigured ? getDatabase(app) : null;

export { db, ref, onValue, set, onDisconnect, remove, isConfigured };
