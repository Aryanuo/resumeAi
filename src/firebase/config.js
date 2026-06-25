import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDPRuWa7LzQxO-GHbXGC4mvt9fVm241ptw",
  authDomain: "resumeai1.firebaseapp.com",
  projectId: "resumeai1",
  storageBucket: "resumeai1.firebasestorage.app",
  messagingSenderId: "343379081662",
  appId: "1:343379081662:web:0fb58c89a10b4d6c04a1ef",
  measurementId: "G-ZR0BYK8MGS"
};

const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

export { storage };
export default app;
