import { db } from './firebase';
import { collection, doc, getDoc, getDocs, query, where, addDoc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';

export interface Wallet {
  id: string;
  userId: string;
  userType: 'buyer' | 'seller' | 'admin';
  availableBalance: number;
  pendingBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
  createdAt: any;
  updatedAt: any;
}

export interface Transaction {
  id: string;
  walletId: string;
  userId: string;
  amount: number;
  type: 'credit' | 'debit';
  status: 'completed' | 'pending' | 'failed';
  description: string;
  referenceId?: string; // Order ID or Withdrawal ID
  createdAt: any;
}

export interface WithdrawalRequest {
  id: string;
  sellerId: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | 'processed';
  paymentMethod: string;
  paymentDetails: string;
  adminNotes?: string;
  createdAt: any;
  processedAt?: any;
}

export const PLATFORM_COMMISSION_RATE = 0.10; // 10% commission

export const getWallet = async (userId: string, userType: 'buyer' | 'seller' | 'admin'): Promise<Wallet> => {
  const walletsRef = collection(db, 'wallets');
  const q = query(walletsRef, where('userId', '==', userId));
  const snapshot = await getDocs(q);
  
  if (!snapshot.empty) {
    const docData = snapshot.docs[0];
    return { id: docData.id, ...docData.data() } as Wallet;
  }
  
  const newWallet = {
    userId,
    userType,
    availableBalance: 0,
    pendingBalance: 0,
    totalEarned: 0,
    totalWithdrawn: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };
  
  const docRef = await addDoc(walletsRef, newWallet);
  return { id: docRef.id, ...newWallet } as Wallet;
};

export const processOrderPayment = async (orderId: string, sellerId: string, buyerId: string, amount: number) => {
  const commission = amount * PLATFORM_COMMISSION_RATE;
  const sellerAmount = amount - commission;
  
  const sellerWallet = await getWallet(sellerId, 'seller');
  await updateDoc(doc(db, 'wallets', sellerWallet.id), {
    pendingBalance: sellerWallet.pendingBalance + sellerAmount,
    updatedAt: serverTimestamp()
  });
  
  await addDoc(collection(db, 'transactions'), {
    walletId: sellerWallet.id,
    userId: sellerId,
    amount: sellerAmount,
    type: 'credit',
    status: 'pending',
    description: `Order payment for #${orderId}`,
    referenceId: orderId,
    createdAt: serverTimestamp()
  });
  
  const walletsRef = collection(db, 'wallets');
  const q = query(walletsRef, where('userType', '==', 'admin'));
  const adminSnap = await getDocs(q);
  if (!adminSnap.empty) {
    const adminWallet = adminSnap.docs[0];
    const adminWalletData = adminWallet.data() as Wallet;
    await updateDoc(doc(db, 'wallets', adminWallet.id), {
      availableBalance: adminWalletData.availableBalance + commission,
      totalEarned: adminWalletData.totalEarned + commission,
      updatedAt: serverTimestamp()
    });
    
    await addDoc(collection(db, 'transactions'), {
      walletId: adminWallet.id,
      userId: adminWalletData.userId,
      amount: commission,
      type: 'credit',
      status: 'completed',
      description: `Platform commission from order #${orderId}`,
      referenceId: orderId,
      createdAt: serverTimestamp()
    });
  }
  
  return true;
};

export const completeOrderPayment = async (orderId: string, sellerId: string) => {
  const q = query(collection(db, 'transactions'), where('referenceId', '==', orderId), where('userId', '==', sellerId), where('status', '==', 'pending'));
  const snap = await getDocs(q);
  
  if (snap.empty) return false;
  
  const txDoc = snap.docs[0];
  const txData = txDoc.data() as Transaction;
  
  await updateDoc(doc(db, 'transactions', txDoc.id), {
    status: 'completed'
  });
  
  const sellerWallet = await getWallet(sellerId, 'seller');
  await updateDoc(doc(db, 'wallets', sellerWallet.id), {
    pendingBalance: sellerWallet.pendingBalance - txData.amount,
    availableBalance: sellerWallet.availableBalance + txData.amount,
    totalEarned: sellerWallet.totalEarned + txData.amount,
    updatedAt: serverTimestamp()
  });
  
  return true;
};

export const fetchTransactions = async (userId: string) => {
  const q = query(collection(db, 'transactions'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
};

export const requestWithdrawal = async (sellerId: string, amount: number, paymentMethod: string, paymentDetails: string) => {
  const wallet = await getWallet(sellerId, 'seller');
  
  if (wallet.availableBalance < amount) {
    throw new Error('Insufficient balance');
  }
  
  await updateDoc(doc(db, 'wallets', wallet.id), {
    availableBalance: wallet.availableBalance - amount,
    updatedAt: serverTimestamp()
  });
  
  const reqRef = await addDoc(collection(db, 'withdrawals'), {
    sellerId,
    amount,
    status: 'pending',
    paymentMethod,
    paymentDetails,
    createdAt: serverTimestamp()
  });
  
  await addDoc(collection(db, 'transactions'), {
    walletId: wallet.id,
    userId: sellerId,
    amount: amount,
    type: 'debit',
    status: 'pending',
    description: `Withdrawal request via ${paymentMethod}`,
    referenceId: reqRef.id,
    createdAt: serverTimestamp()
  });
  
  return reqRef.id;
};

export const fetchWithdrawals = async (sellerId: string) => {
  const q = query(collection(db, 'withdrawals'), where('sellerId', '==', sellerId), orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WithdrawalRequest));
};
