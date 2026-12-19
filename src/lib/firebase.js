import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyA3wv3mg_DT7FlM_i_V5lpkeBi2awECvaQ",
  authDomain: "ksathi-52292.firebaseapp.com",
  projectId: "ksathi-52292",
  storageBucket: "ksathi-52292.firebasestorage.app",
  messagingSenderId: "746385133212",
  appId: "1:746385133212:web:40b646967a81d7be8a6759" // Switched 'android' to 'web' for valid config
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
// const analytics = getAnalytics(app);
