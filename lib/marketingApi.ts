import { db } from './firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc, updateDoc } from 'firebase/firestore';

// Coupons
export interface Coupon {
  id?: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  sellerId: string;
  minPurchase?: number;
  validUntil: any;
  isActive: boolean;
}

export const validateCoupon = async (code: string, sellerId: string, cartTotal: number) => {
  const q = query(collection(db, 'coupons'), where('code', '==', code), where('sellerId', '==', sellerId), where('isActive', '==', true));
  const snap = await getDocs(q);
  if (snap.empty) throw new Error('Invalid or expired coupon');
  
  const coupon = snap.docs[0].data() as Coupon;
  if (coupon.validUntil && coupon.validUntil.toDate() < new Date()) {
    throw new Error('Coupon expired');
  }
  if (coupon.minPurchase && cartTotal < coupon.minPurchase) {
    throw new Error(`Minimum purchase of $${coupon.minPurchase} required`);
  }
  
  return coupon;
};

// Recently Viewed (Local Storage)
export const addRecentlyViewed = (productId: string) => {
  if (typeof window !== 'undefined') {
    let viewed = JSON.parse(localStorage.getItem('wm_recent') || '[]');
    viewed = viewed.filter((id: string) => id !== productId);
    viewed.unshift(productId);
    if (viewed.length > 10) viewed.pop();
    localStorage.setItem('wm_recent', JSON.stringify(viewed));
  }
};
