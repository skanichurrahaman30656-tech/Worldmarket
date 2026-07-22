import { db } from './firebase';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

export const followSeller = async (userId: string, sellerId: string) => {
  const sellerRef = doc(db, 'users', sellerId);
  const userRef = doc(db, 'users', userId);
  
  await updateDoc(sellerRef, { followers: arrayUnion(userId) });
  await updateDoc(userRef, { following: arrayUnion(sellerId) });
};

export const unfollowSeller = async (userId: string, sellerId: string) => {
  const sellerRef = doc(db, 'users', sellerId);
  const userRef = doc(db, 'users', userId);
  
  await updateDoc(sellerRef, { followers: arrayRemove(userId) });
  await updateDoc(userRef, { following: arrayRemove(sellerId) });
};
