import { db, auth, storage } from './firebase';
import { collection, doc, setDoc, getDoc, getDocs, addDoc, updateDoc, query, where, orderBy, deleteDoc, serverTimestamp, getDocsFromServer, getDocsFromCache, limit, startAfter } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export async function createProduct(productData: any, imageFiles: File[] = [], videoFiles: File[] = []) {
  const user = auth.currentUser;
  if (!user) throw new Error("Must be logged in");

  const imageUrls: string[] = [];
  const videoUrls: string[] = [];
  
  // Create product document first to get ID
  const docRef = doc(collection(db, 'products'));
  const productId = docRef.id;

  // Upload Images
  for (const file of imageFiles) {
    const storageRef = ref(storage, `products/${productId}/images/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    imageUrls.push(url);
  }

  // Upload Videos
  for (const file of videoFiles) {
    const storageRef = ref(storage, `products/${productId}/videos/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    videoUrls.push(url);
  }

  const finalProductData = {
    ...productData,
    sellerId: user.uid,
    imageUrls,
    videoUrls,
    status: productData.status || 'Pending Review', // Draft, Pending Review, Approved, Rejected, Out of Stock, Hidden, Soft Delete
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(docRef, finalProductData);
  return productId;
}

export async function updateProduct(productId: string, productData: any) {
  const user = auth.currentUser;
  if (!user) throw new Error("Must be logged in");
  
  const productRef = doc(db, 'products', productId);
  await updateDoc(productRef, {
    ...productData,
    updatedAt: serverTimestamp()
  });
}


export async function updateStoreProfile(storeData: any) {
  const user = auth.currentUser;
  if (!user) throw new Error("Must be logged in");

  const storeRef = doc(db, 'stores', user.uid);
  await setDoc(storeRef, {
    ...storeData,
    ownerId: user.uid,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}




export async function fetchProducts(categoryId?: string, lastDoc?: any, pageLimit: number = 20) {
  let q = query(collection(db, 'products'), orderBy('createdAt', 'desc'), limit(pageLimit));
  if (categoryId) {
    q = query(collection(db, 'products'), where('category', '==', categoryId), orderBy('createdAt', 'desc'), limit(pageLimit));
  }
  if (lastDoc) {
     q = query(q, startAfter(lastDoc));
  }
  
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}



export async function getUserProfile(uid: string) {
  const docRef = doc(db, 'users', uid);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) return { id: docSnap.id, ...docSnap.data() };
  return null;
}

export async function syncUserProfile(user: any, additionalData: any = {}) {
  if (!user) return;
  const userRef = doc(db, 'users', user.uid);
  const userDoc = await getDoc(userRef);
  if (!userDoc.exists()) {
    // Determine initial role
    let role = 'Buyer';
    if (user.email === 'owner@worldmarket.com') {
      role = 'Super Admin';
    }
    
    await setDoc(userRef, {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || additionalData.name || 'User',
      phone: user.phoneNumber || additionalData.phone || '',
      country: additionalData.country || '',
      state: additionalData.state || '',
      city: additionalData.city || '',
      address: additionalData.address || '',
      postalCode: additionalData.postalCode || '',
      profilePhoto: user.photoURL || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      isVerified: false,
      isSeller: false,
      isBuyer: true,
      rating: 0,
      followers: 0,
      following: 0,
      role
    });
  } else if (additionalData.role) {
     // update role if explicitly asked (admin use)
     await updateDoc(userRef, { role: additionalData.role, updatedAt: serverTimestamp() });
  }
}
