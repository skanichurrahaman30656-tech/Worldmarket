'use server'
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

import { cookies } from 'next/headers';

const OWNER_UID = "owner_sk_anisur_rahaman_90210";

type Role = 'Super Admin' | 'Admin' | 'Moderator' | 'Seller' | 'Buyer';

interface User {
  uid: string;
  name: string;
  role: Role;
}

// In-memory audit log for demonstration
// In production, this would be a secure database table
const auditLogs: { timestamp: string, action: string, uid: string, details: string }[] = [];

// Mock database of users
const users: Record<string, User> = {
  [OWNER_UID]: {
    uid: OWNER_UID,
    name: "SK Anisur Rahaman",
    role: "Super Admin",
  },
  "seller_1": {
    uid: "seller_1",
    name: "TechElectro Store",
    role: "Seller",
  },
  "buyer_1": {
    uid: "buyer_1",
    name: "Alice M.",
    role: "Buyer",
  }
};

export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const uid = cookieStore.get('session_uid')?.value;
  if (!uid) return null;
  
  if (uid === OWNER_UID) {
     return users[OWNER_UID];
  }

  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return { uid: userDoc.id, ...userDoc.data() } as User;
    }
  } catch (e) {
    console.error("Error fetching user from firestore:", e);
  }
  
  return users[uid] || null;
}

export async function checkAdminAccess() {
  const user = await getCurrentUser();
  // Server-side permission check ensuring ONLY the Owner UID can access
  if (!user || user.uid !== OWNER_UID || user.role !== 'Super Admin') {
    return { authorized: false, message: "Access Denied. You do not have permission to access this page." };
  }
  return { authorized: true, user };
}

export async function logAuditAction(action: string, details: string) {
  const user = await getCurrentUser();
  if (user && user.uid === OWNER_UID) {
    auditLogs.unshift({
      timestamp: new Date().toISOString(),
      action,
      uid: user.uid,
      details,
    });
  }
}

export async function loginAsOwner(rememberDevice: boolean = false) {
  const cookieStore = await cookies();
  
  cookieStore.set('session_uid', OWNER_UID, {
    httpOnly: true, // Secure session
    secure: process.env.NODE_ENV === 'production',
    maxAge: rememberDevice ? 60 * 60 * 24 * 30 : 60 * 60 * 24, // 30 days if trusted, else 1 day
    path: '/',
  });
  
  auditLogs.unshift({
      timestamp: new Date().toISOString(),
      action: 'LOGIN',
      uid: OWNER_UID,
      details: 'Super Admin logged in from new session.',
  });
  
  return { success: true, user: users[OWNER_UID] };
}

export async function logout() {
  const user = await getCurrentUser();
  if (user) {
    auditLogs.unshift({
      timestamp: new Date().toISOString(),
      action: 'LOGOUT',
      uid: user.uid,
      details: 'User logged out securely',
    });
  }
  
  const cookieStore = await cookies();
  cookieStore.delete('session_uid');
  return { success: true };
}

export async function getAuditLogs() {
  const access = await checkAdminAccess();
  if (!access.authorized) throw new Error("Unauthorized");
  return auditLogs;
}
