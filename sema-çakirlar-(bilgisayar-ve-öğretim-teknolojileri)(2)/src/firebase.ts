import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Import the Firebase configuration
import firebaseConfigLocal from './firebase-applet-config.json';

let firebaseConfig = {
  apiKey: "PLACEHOLDER",
  authDomain: "PLACEHOLDER",
  projectId: "PLACEHOLDER",
  storageBucket: "PLACEHOLDER",
  messagingSenderId: "PLACEHOLDER",
  appId: "PLACEHOLDER"
};

if (firebaseConfigLocal && firebaseConfigLocal.apiKey !== "PLACEHOLDER") {
  firebaseConfig = firebaseConfigLocal;
}

const isConfigValid = firebaseConfig.apiKey !== "PLACEHOLDER";

let app;
let auth: any;
let db: any;

if (isConfigValid) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  // Mock Firebase for Local Storage Fallback
  auth = {
    currentUser: { uid: 'local-teacher', displayName: 'Sema ÇAKIRLAR (Balık Burcu)', email: 'semacakrlar@gmail.com' },
    onAuthStateChanged: (callback: any) => {
      callback({ uid: 'local-teacher', displayName: 'Sema ÇAKIRLAR (Balık Burcu)', email: 'semacakrlar@gmail.com' });
      return () => {};
    },
    signInWithPopup: () => Promise.resolve({ user: { uid: 'local-teacher' } }),
    signOut: () => { window.location.reload(); }
  };
  db = {}; // Will be ignored by local storage fallback
}

export { auth, db };
export default isConfigValid ? app : null;
