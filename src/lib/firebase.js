import { initializeApp } from "firebase/app";
import { connectAuthEmulator, createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut } from "firebase/auth";

const env = import.meta.env;
// These values are public in every web build. Only the API key has no default.
const auth = getAuth(initializeApp({
  apiKey: env.REACT_APP_FIREBASE_API_KEY || "missing-api-key",
  authDomain: env.REACT_APP_FIREBASE_AUTH_DOMAIN || "skillex-990d4.firebaseapp.com",
  projectId: env.REACT_APP_FIREBASE_PROJECT_ID || "skillex-990d4",
  appId: env.REACT_APP_FIREBASE_APP_ID || "1:289475381742:web:52c00a098e662d2afbe6ff",
}));
if (env.REACT_APP_AUTH_EMULATOR) connectAuthEmulator(auth, env.REACT_APP_AUTH_EMULATOR, { disableWarnings: true });

const problems = {
  "auth/email-already-in-use": "This email already has an account. Sign in instead.",
  "auth/invalid-credential": "The email or password is wrong.",
  "auth/wrong-password": "The email or password is wrong.",
  "auth/user-not-found": "The email or password is wrong.",
  "auth/invalid-email": "This email address isn't valid.",
  "auth/weak-password": "Use a longer password.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes.",
  "auth/popup-closed-by-user": "The Google window was closed before you signed in.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/unauthorized-domain": "This web address isn't allowed in Firebase yet.",
  "auth/network-request-failed": "Can't reach the sign-in service. Check your connection.",
};
const run = async (work) => {
  try {
    return await work();
  } catch (error) {
    throw Object.assign(new Error(problems[error.code] || "Sign-in didn't work. Try again."), { code: error.code });
  }
};
const tokenOf = async (work) => (await run(work)).user.getIdToken();

export const signUpWithEmail = (email, password) => tokenOf(() => createUserWithEmailAndPassword(auth, email, password));
export const signInWithEmail = (email, password) => tokenOf(() => signInWithEmailAndPassword(auth, email, password));
export const signInWithGoogle = () => tokenOf(() => signInWithPopup(auth, new GoogleAuthProvider()));
export const resetPassword = (email) => run(() => sendPasswordResetEmail(auth, email));
export const leave = () => signOut(auth).catch(() => {});
