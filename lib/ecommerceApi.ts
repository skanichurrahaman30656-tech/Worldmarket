import { db } from './firebase';
import { collection, doc, getDoc, getDocs, query, where, addDoc, updateDoc, serverTimestamp, setDoc, orderBy, limit, deleteDoc } from 'firebase/firestore';

// Types
export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  title: string;
  image: string;
  sellerId: string;
}

export interface Review {
  id?: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export interface Address {
  id?: string;
  userId: string;
  fullName: string;
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  isDefault: boolean;
}

export interface Order {
  id?: string;
  buyerId: string;
  sellerId: string;
  items: CartItem[];
  totalAmount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  shippingAddress: Address;
  timeline: { status: string; date: any; description: string }[];
  createdAt: any;
}

// Cart Persistence (Local Storage for offline, syncs to Firebase on login)
export const saveLocalCart = (cart: CartItem[]) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('wm_cart', JSON.stringify(cart));
  }
};

export const getLocalCart = (): CartItem[] => {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem('wm_cart');
    return data ? JSON.parse(data) : [];
  }
  return [];
};

export const syncCartToCloud = async (userId: string, cart: CartItem[]) => {
  if (cart.length === 0) return;
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, { savedCart: cart });
};

// Wishlist
export const toggleWishlist = async (userId: string, productId: string) => {
  const wishlistRef = collection(db, 'users', userId, 'wishlist');
  const q = query(wishlistRef, where('productId', '==', productId));
  const snapshot = await getDocs(q);
  
  if (snapshot.empty) {
    await addDoc(wishlistRef, { productId, addedAt: serverTimestamp() });
    return true; // Added
  } else {
    await deleteDoc(snapshot.docs[0].ref);
    return false; // Removed
  }
};

// Reviews
export const addReview = async (review: Review) => {
  const reviewsRef = collection(db, 'reviews');
  await addDoc(reviewsRef, { ...review, createdAt: serverTimestamp() });
  
  // Update product average rating (Simplified)
  const productRef = doc(db, 'products', review.productId);
  const pSnap = await getDoc(productRef);
  if (pSnap.exists()) {
    const data = pSnap.data();
    const oldRating = data.rating || 0;
    const oldReviewsCount = data.reviewsCount || 0;
    const newCount = oldReviewsCount + 1;
    const newRating = ((oldRating * oldReviewsCount) + review.rating) / newCount;
    await updateDoc(productRef, { rating: newRating, reviewsCount: newCount });
  }
};

// Addresses
export const addAddress = async (address: Address) => {
  const addrRef = collection(db, 'users', address.userId, 'addresses');
  if (address.isDefault) {
    // Reset others
    const all = await getDocs(addrRef);
    all.forEach(async (d) => {
      await updateDoc(d.ref, { isDefault: false });
    });
  }
  await addDoc(addrRef, address);
};

// Order Tracking & Timeline
export const updateOrderStatus = async (orderId: string, status: Order['status'], description: string, trackingNumber?: string) => {
  const orderRef = doc(db, 'orders', orderId);
  const updateData: any = { status };
  if (trackingNumber) updateData.trackingNumber = trackingNumber;
  
  const oSnap = await getDoc(orderRef);
  if (oSnap.exists()) {
    const timeline = oSnap.data().timeline || [];
    timeline.push({ status, description, date: new Date().toISOString() });
    updateData.timeline = timeline;
    await updateDoc(orderRef, updateData);
  }
};
