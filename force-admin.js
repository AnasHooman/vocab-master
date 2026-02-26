
import { initializeApp } from "firebase/app";
import { getFirestore, doc, updateDoc, setDoc, getDoc } from "firebase/firestore";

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
const db = getFirestore(app);

async function forceAdmin() {
    const userId = "CIfvjJfsJFUz7mHO9xLwmFZ7FHt2";
    const userRef = doc(db, "users", userId);

    try {
        const snap = await getDoc(userRef);
        console.log("Current Data:", snap.data());

        await setDoc(userRef, {
            email: "suntay@naver.com",
            role: "admin",
            displayName: "원장님(Suntay)",
            createdAt: new Date(),
            stats: { score: 5000, completedLevels: 5, streak: 24 }
        }, { merge: true });

        console.log("Successfully forced Admin role and data for ID:", userId);
        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}

forceAdmin();
