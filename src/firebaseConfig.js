// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword 
} from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration. Set the REACT_APP_FIREBASE_ values in
// .env to use your own project. These values are public in every web build.
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "missing-api-key",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "skillex-990d4.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "skillex-990d4",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "skillex-990d4.firebasestorage.app",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "289475381742",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "1:289475381742:web:52c00a098e662d2afbe6ff",
  measurementId: process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-BQLMDMMN5Q"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider, signInWithPopup, createUserWithEmailAndPassword };