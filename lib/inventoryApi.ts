import { db } from './firebase';
import { doc, getDoc, updateDoc, runTransaction } from 'firebase/firestore';

export const checkStock = async (productId: string, quantity: number) => {
  const docRef = doc(db, 'products', productId);
  const docSnap = await getDoc(docRef);
  if (!docSnap.exists()) return false;
  
  const data = docSnap.data();
  return (data.stock || 0) >= quantity;
};

export const updateInventory = async (productId: string, quantityChange: number) => {
  const docRef = doc(db, 'products', productId);
  
  await runTransaction(db, async (transaction) => {
    const docSnap = await transaction.get(docRef);
    if (!docSnap.exists()) throw new Error('Product not found');
    
    const newStock = Math.max(0, (docSnap.data().stock || 0) + quantityChange);
    transaction.update(docRef, { stock: newStock });
  });
  
  return true;
};
