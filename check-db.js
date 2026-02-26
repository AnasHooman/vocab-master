import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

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

async function checkAllWords() {
    try {
        const usersRef = collection(db, "users");
        const userSnap = await getDocs(usersRef);

        console.log(`--- Checking ${userSnap.size} Users ---`);
        for (const userDoc of userSnap.docs) {
            const userData = userDoc.data();
            console.log(`User: ${userData.email} (${userDoc.id})`);

            const wordsRef = collection(db, "users", userDoc.id, "words");
            const wordsSnap = await getDocs(wordsRef);

            if (wordsSnap.empty) {
                console.log("  No words found.");
                continue;
            }

            console.log(`  Found ${wordsSnap.size} words:`);
            wordsSnap.forEach(wordDoc => {
                const w = wordDoc.data();
                console.log(`    [${w.en}] -> ${w.kr}`);
            });
        }
        process.exit(0);
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}

checkAllWords();
