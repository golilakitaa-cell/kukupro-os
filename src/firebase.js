import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "WEKA_API_KEY",
  authDomain: "WEKA_AUTH_DOMAIN",
  projectId: "WEKA_PROJECT_ID",
  storageBucket: "WEKA_STORAGE_BUCKET",
  messagingSenderId: "WEKA_SENDER_ID",
  appId: "WEKA_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
