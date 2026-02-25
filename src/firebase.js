import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBuuTX4dtjnz7lUNQs5cRMFtYL5muJubHU",
    authDomain: "vocamaster-12aae.firebaseapp.com",
    projectId: "vocamaster-12aae",
    storageBucket: "vocamaster-12aae.firebasestorage.app",
    messagingSenderId: "560338757954",
    appId: "1:560338757954:web:e9a6c652a10a1e2f6c00db",
    measurementId: "G-PH31ZV66Z0"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
