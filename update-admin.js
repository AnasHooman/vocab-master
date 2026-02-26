
import { initializeApp } from "firebase/app";
import { getFirestore, collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";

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

async function setAdmin(email) {
    try {
        const usersRef = collection(db, "users");
        const q = query(usersRef, where("email", "==", email));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            console.log(`User with email ${email} not found. Listing all available users:`);
            const allUsers = await getDocs(usersRef);
            allUsers.forEach(doc => {
                console.log(` - ${doc.data().email} (${doc.data().displayName})`);
            });
            return;
        }

        const userDoc = querySnapshot.docs[0];
        const userRef = doc(db, "users", userDoc.id);

        await updateDoc(userRef, {
            role: "admin"
        });

        console.log(`Successfully updated ${email} to admin role!`);
        process.exit(0);
    } catch (error) {
        console.error("Error updating user:", error);
        process.exit(1);
    }
}

setAdmin("suntay@naver.com");
