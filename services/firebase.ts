import { initializeApp } from "firebase/app";
import { initializeAuth, indexedDBLocalPersistence,browserLocalPersistence } from "firebase/auth"; 
import { getFirestore } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyBe8eqbLJcXMWxrYZLrNpfL97M9-Cj6tUY",
  authDomain: "miyazi-app.firebaseapp.com",
  projectId: "miyazi-app",
  storageBucket: "miyazi-app.firebasestorage.app",
  messagingSenderId: "309268547638",
  appId: "1:309268547638:web:a29f1fa5924355ce21f097",
  measurementId: "G-FGDH9CSSE4"
};


const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {});

export const db = getFirestore(app);