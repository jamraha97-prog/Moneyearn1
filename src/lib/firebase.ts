import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  apiKey: 'AIzaSyDY_iswUTfa5xS_OAsowd91c20u9pMA4yU',
  authDomain: 'taskearn-f80a1.firebaseapp.com',
  projectId: 'taskearn-f80a1',
  storageBucket: 'taskearn-f80a1.firebasestorage.app',
  messagingSenderId: '464125273315',
  appId: '1:464125273315:web:ca3f6de81147b23c5fd1d6',
  measurementId: 'G-95ZHV3N2RH',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

let analyticsInstance: Analytics | null = null;

export async function initAnalytics(): Promise<Analytics | null> {
  if (analyticsInstance) return analyticsInstance;
  try {
    const supported = await isSupported();
    if (supported) {
      analyticsInstance = getAnalytics(firebaseApp);
    }
  } catch {
    analyticsInstance = null;
  }
  return analyticsInstance;
}
