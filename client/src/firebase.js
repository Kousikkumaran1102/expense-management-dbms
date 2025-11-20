import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBWj4JQG_PF24duhyZRJxt24WW9w_faU4g",
  authDomain: "expense-tracker-1edfe.firebaseapp.com",
  projectId: "expense-tracker-1edfe",
  storageBucket: "expense-tracker-1edfe.firebasestorage.app",
  messagingSenderId: "22856025805",
  appId: "1:22856025805:web:6f49ca6709adde61478b84"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

