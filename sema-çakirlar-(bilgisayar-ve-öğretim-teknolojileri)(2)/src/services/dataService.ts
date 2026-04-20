
import { 
  collection, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  doc, 
  query, 
  where,
  onSnapshot,
  Timestamp
} from 'firebase/firestore';
import { db } from '../firebase';
import { localDataService } from './localDataService';

const isFirebaseActive = Object.keys(db).length > 0;

export const dataService = {
  subscribe: <T extends { id: string }>(colName: string, userId: string, callback: (data: T[]) => void) => {
    if (isFirebaseActive) {
      const q = query(collection(db, colName), where('userId', '==', userId));
      return onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
        callback(data);
      }, (error) => {
        console.error(`Firebase error on ${colName}:`, error);
        // Fallback to local on error
        callback(localDataService.getCollection<T>(colName));
      });
    } else {
      callback(localDataService.getCollection<T>(colName));
      return () => {}; // No-op unsubscribe
    }
  },

  add: async <T extends { userId: string }>(colName: string, item: any) => {
    const generateId = () => {
      try {
        return crypto.randomUUID();
      } catch (e) {
        return Date.now().toString() + Math.random().toString(36).substring(2, 9);
      }
    };

    if (isFirebaseActive) {
      try {
        const docRef = await addDoc(collection(db, colName), {
          ...item,
          addedAt: Timestamp.now().toMillis()
        });
        return { id: docRef.id, ...item };
      } catch (error) {
        console.error(`Firebase add error on ${colName}:`, error);
        return localDataService.addItem(colName, { ...item, id: generateId(), addedAt: Date.now() });
      }
    } else {
      return localDataService.addItem(colName, { ...item, id: generateId(), addedAt: Date.now() });
    }
  },

  delete: async (colName: string, id: string) => {
    if (isFirebaseActive) {
      try {
        await deleteDoc(doc(db, colName, id));
      } catch (error) {
        console.error(`Firebase delete error on ${colName}:`, error);
        localDataService.deleteItem(colName, id);
      }
    } else {
      localDataService.deleteItem(colName, id);
    }
  }
};
