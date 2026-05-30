
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB6HtI_Y-Fl1dvHDjSbn1WrzjIojG7swbE",
  authDomain: "studio-1928911913-5b9b5.firebaseapp.com",
  projectId: "studio-1928911913-5b9b5",
  storageBucket: "studio-1928911913-5b9b5.firebasestorage.app",
  messagingSenderId: "201827388072",
  appId: "1:201827388072:web:6c744f0765184423e8909d"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const auth = getAuth(app);
export const db = getFirestore(app);
