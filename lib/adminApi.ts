import { db } from './firebase';
import { collection, getDocs, doc, updateDoc, setDoc, deleteDoc, query, orderBy, serverTimestamp, addDoc, getDoc } from 'firebase/firestore';

export async function fetchAllUsers() {
  const snapshot = await getDocs(collection(db, 'users'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateUserRole(uid: string, role: string) {
  await updateDoc(doc(db, 'users', uid), { role, updatedAt: serverTimestamp() });
}

export async function fetchAllStores() {
  const snapshot = await getDocs(collection(db, 'stores'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateStoreStatus(storeId: string, status: string) {
  await updateDoc(doc(db, 'stores', storeId), { status, updatedAt: serverTimestamp() });
}

export async function fetchAllProducts() {
  const snapshot = await getDocs(query(collection(db, 'products'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateProductStatus(productId: string, status: string) {
  await updateDoc(doc(db, 'products', productId), { status, updatedAt: serverTimestamp() });
}

export async function fetchAllOrders() {
  const snapshot = await getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateOrderStatus(orderId: string, status: string) {
  await updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() });
}

export async function fetchWithdrawRequests() {
  const snapshot = await getDocs(query(collection(db, 'withdraw_requests'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateWithdrawRequest(id: string, status: string) {
  await updateDoc(doc(db, 'withdraw_requests', id), { status, updatedAt: serverTimestamp() });
}

export async function fetchTransactions() {
  const snapshot = await getDocs(query(collection(db, 'transactions'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function fetchReports() {
  const snapshot = await getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc')));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function updateReportStatus(id: string, status: string) {
  await updateDoc(doc(db, 'reports', id), { status, updatedAt: serverTimestamp() });
}

export async function sendNotification(data: any) {
  await addDoc(collection(db, 'notifications'), { ...data, createdAt: serverTimestamp() });
}

export async function fetchCategories() {
  const snapshot = await getDocs(collection(db, 'categories'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function addCategory(data: any) {
  await addDoc(collection(db, 'categories'), { ...data, createdAt: serverTimestamp() });
}

export async function deleteCategory(id: string) {
  await deleteDoc(doc(db, 'categories', id));
}

export async function fetchCoupons() {
  const snapshot = await getDocs(collection(db, 'coupons'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function addCoupon(data: any) {
  await addDoc(collection(db, 'coupons'), { ...data, createdAt: serverTimestamp() });
}

export async function deleteCoupon(id: string) {
  await deleteDoc(doc(db, 'coupons', id));
}

export async function fetchBanners() {
  const snapshot = await getDocs(collection(db, 'banners'));
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

export async function addBanner(data: any) {
  await addDoc(collection(db, 'banners'), { ...data, createdAt: serverTimestamp() });
}

export async function deleteBanner(id: string) {
  await deleteDoc(doc(db, 'banners', id));
}

export async function fetchSettings() {
  const docSnap = await getDoc(doc(db, 'settings', 'global'));
  if (docSnap.exists()) return docSnap.data();
  return { siteName: 'WorldMarket', commissionRate: 10, currency: 'USD' };
}

export async function saveSettings(data: any) {
  await setDoc(doc(db, 'settings', 'global'), data, { merge: true });
}
