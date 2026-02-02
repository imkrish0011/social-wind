import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyALkHAEiipBibLRapkLjha1k9Luwq4rSJQ",
    authDomain: "social-wind.firebaseapp.com",
    projectId: "social-wind",
    storageBucket: "social-wind.firebasestorage.app",
    messagingSenderId: "900998423928",
    appId: "1:900998423928:web:094d754a1c662eb59cd48d",
    measurementId: "G-PJ205ZKBXM"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
