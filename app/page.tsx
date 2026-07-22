'use client';
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

import React, { useState, useEffect } from 'react';
import { checkAdminAccess, logout, loginAsOwner, getAuditLogs } from './actions';
import { auth, db } from '../lib/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  RecaptchaVerifier, 
  signInWithPhoneNumber,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { sendEmailVerification } from 'firebase/auth';
import { sendPasswordResetEmail } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { fetchProducts, createProduct } from '../lib/api';
import { syncUserProfile } from '../lib/api';
import {
  fetchAllUsers, updateUserRole, fetchAllStores, updateStoreStatus, fetchAllProducts, updateProductStatus,
  fetchAllOrders, updateOrderStatus, fetchWithdrawRequests, updateWithdrawRequest, fetchTransactions,
  fetchReports, updateReportStatus, sendNotification, fetchCategories, addCategory, deleteCategory,
  fetchCoupons, addCoupon, deleteCoupon, fetchBanners, addBanner, deleteBanner, fetchSettings, saveSettings
} from '../lib/adminApi';

import {
  WifiOff,
  Search,
  ShoppingCart,
  User,
  Heart,
  Menu,
  X,
  Upload,
  Settings,
  Star,
  MapPin,
  Truck,
  Shield,
  MessageSquare,
  Package,
  DollarSign,
  AlertTriangle,
  Users,
  Activity,
  AlertCircle,
  Bell,
  CheckCircle2,
  Image as ImageIcon,
  Send,
  Download,
  Smartphone,
  PieChart,
  BadgeCheck,
  Mic,
  Camera,
  Globe,
  ChevronDown, Filter,
  Sparkles,
  Zap,
  Clock,
  TrendingUp,
  Languages,
  Banknote,
  Bot
, List, Tag, Ticket, Percent, Mail, UserCheck, Eye, Store, ClipboardList, CreditCard, BellRing, Link2, Plus, Trash2 , Video, Archive } from 'lucide-react';

type ViewState = 'home' | 'product' | 'seller-dashboard' | 'admin-dashboard' | 'buyer-dashboard' | 'login' | 'messages' | 'settings' | 'help-center';

export default function WorldMarket() {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [accessDeniedMsg, setAccessDeniedMsg] = useState<string | null>(null);
    
  const [isOffline, setIsOffline] = useState(false);
  
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error);
    }
    
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOffline(!navigator.onLine);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);
  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  
    useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // Sync Firebase Auth state with server-side cookie
        const token = await user.getIdToken();
        document.cookie = `session_token=${token}; path=/; max-age=86400; secure; samesite=strict`;
        document.cookie = `session_uid=${user.uid}; path=/; max-age=86400; secure; samesite=strict`;
      } else {
        document.cookie = `session_token=; path=/; max-age=0`;
        document.cookie = `session_uid=; path=/; max-age=0`;
      }
    });
    return () => unsubscribe();
  }, []);


  useEffect(() => {
    // Check if we arrived here with an access denied flag from middleware
    if (typeof window !== 'undefined' && window.location.search.includes('access_denied=true')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAccessDeniedMsg("Access Denied. You do not have permission to access this page.");
      // Clean up URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const handleLogout = async () => {
    if (auth.currentUser) await auth.signOut();
    await logout();
    navigateTo('home');
  };

  const navigateTo = async (view: ViewState, productId?: number) => {
    setAccessDeniedMsg(null);
    if (view === 'admin-dashboard') {
      const access = await checkAdminAccess();
      if (!access.authorized) {
        setAccessDeniedMsg(access.message || "Access Denied. You do not have permission to access this page.");
        setCurrentView('home');
        setIsMobileMenuOpen(false);
        return;
      }
    }

    setCurrentView(view);
    if (productId) setSelectedProduct(productId);
    setIsMobileMenuOpen(false);
    setShowNotifications(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* Access Denied Banner */}
      {accessDeniedMsg && (
        <div className="bg-red-500 text-white px-4 py-3 text-center font-bold relative z-[60]">
          {accessDeniedMsg}
          <button onClick={() => setAccessDeniedMsg(null)} className="absolute right-4 top-3 text-red-100 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Global Top Bar */}
      <div className="bg-slate-900 text-slate-300 py-1.5 px-4 text-[11px] font-bold hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <span className="flex items-center cursor-pointer hover:text-white transition-colors"><MapPin className="w-3 h-3 mr-1" /> Deliver to: New York, US</span>
            <span className="flex items-center text-blue-400"><Sparkles className="w-3 h-3 mr-1" /> AI Location Enabled</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="flex items-center cursor-pointer hover:text-white transition-colors"><Globe className="w-3 h-3 mr-1" /> EN <ChevronDown className="w-3 h-3 ml-0.5" /></span>
            <span className="flex items-center cursor-pointer hover:text-white transition-colors"><Banknote className="w-3 h-3 mr-1" /> USD ($) <ChevronDown className="w-3 h-3 ml-0.5" /></span>
            <span className="cursor-pointer hover:text-white transition-colors border-l border-slate-700 pl-4">Help Center</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => navigateTo('home')}>
              <span className="text-2xl font-black text-blue-600 tracking-tight flex items-center">WorldMarket <Sparkles className="w-4 h-4 text-blue-500 ml-1" /></span>
            </div>

            {/* Desktop Search */}
            <div className="hidden md:flex flex-1 max-w-2xl mx-8 relative z-50 group/search">
              <div className="relative w-full flex items-center">
                <input
                  type="text"
                  placeholder="Ask AI or search products, brands..."
                  className="w-full pl-11 pr-24 py-2.5 border-2 border-slate-200 rounded-full focus:outline-none focus:ring-0 focus:border-blue-600 bg-slate-50 transition-colors font-medium"
                />
                <Sparkles className="absolute left-4 h-5 w-5 text-blue-500" />
                <div className="absolute right-3 flex items-center space-x-2">
                  <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="Voice Search">
                    <Mic className="h-4 w-4" />
                  </button>
                  <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors" title="Image Search">
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
              </div>
              
              {/* Search Suggestions Dropdown */}
              <div className="absolute top-full left-0 w-full mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl opacity-0 invisible group-focus-within/search:opacity-100 group-focus-within/search:visible transition-all duration-200 overflow-hidden">
                <div className="p-4 grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> Trending Searches</h4>
                    <ul className="space-y-2">
                      <li className="text-sm font-medium text-slate-700 hover:text-blue-600 cursor-pointer flex items-center"><Search className="w-3 h-3 mr-2 text-slate-400"/> Wireless earbuds noise cancelling</li>
                      <li className="text-sm font-medium text-slate-700 hover:text-blue-600 cursor-pointer flex items-center"><Search className="w-3 h-3 mr-2 text-slate-400"/> Ergonomic office chair</li>
                      <li className="text-sm font-medium text-slate-700 hover:text-blue-600 cursor-pointer flex items-center"><Search className="w-3 h-3 mr-2 text-slate-400"/> Mechanical keyboard silent</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center"><Clock className="w-3 h-3 mr-1" /> Recent Searches</h4>
                    <ul className="space-y-2">
                      <li className="text-sm font-medium text-slate-700 hover:text-blue-600 cursor-pointer flex items-center"><Clock className="w-3 h-3 mr-2 text-slate-400"/> 4k gaming monitor</li>
                      <li className="text-sm font-medium text-slate-700 hover:text-blue-600 cursor-pointer flex items-center"><Clock className="w-3 h-3 mr-2 text-slate-400"/> running shoes size 10</li>
                    </ul>
                  </div>
                </div>
                <div className="bg-slate-50 p-4 border-t border-slate-100">
                  <div className="flex items-center text-sm font-bold text-blue-700">
                    <Sparkles className="w-4 h-4 mr-2" /> Try asking: &quot;Find me a gift for a photographer under $200&quot;
                  </div>
                </div>
              </div>
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-5">
              <a href="/stores" className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">
                Stores
              </a>
              <button onClick={() => navigateTo('seller-dashboard')} className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">
                Sell
              </button>
              <button onClick={() => navigateTo('admin-dashboard')} className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors">
                Admin
              </button>
              
              <div className="w-px h-6 bg-slate-200 mx-2"></div>

              <button className="text-slate-600 hover:text-blue-600 transition-colors relative" onClick={() => setShowNotifications(!showNotifications)}>
                <Bell className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">3</span>
              </button>
              
              <button onClick={() => navigateTo('messages')} className="text-slate-600 hover:text-blue-600 transition-colors relative">
                <MessageSquare className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">1</span>
              </button>

              <button className="text-slate-600 hover:text-blue-600 transition-colors relative">
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full border-2 border-white">2</span>
              </button>
              
              {!firebaseUser ? (
              <button onClick={() => navigateTo('login')} className="flex items-center space-x-2 text-slate-600 hover:text-blue-600 transition-colors ml-2 bg-slate-100 px-3 py-1.5 rounded-full">
                <User className="h-5 w-5" />
                <span className="text-sm font-semibold">Login</span>
              </button>
            ) : (
              <div className="flex items-center space-x-4 ml-2">
                <span className="text-sm font-bold text-slate-700 max-w-[120px] truncate" title={firebaseUser.displayName || firebaseUser.email || 'User'}>
                  {firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User')}
                </span>
                <button onClick={handleLogout} className="text-sm font-bold text-red-600 hover:text-red-700 transition-colors bg-red-50 px-3 py-1.5 rounded-full">
                  Sign Out
                </button>
              </div>
            )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden flex items-center space-x-4">
              <button className="text-slate-600 relative" onClick={() => setShowNotifications(!showNotifications)}>
                <Bell className="h-6 w-6" />
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">3</span>
              </button>
              <button className="text-slate-600 relative">
                <ShoppingCart className="h-6 w-6" />
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">2</span>
              </button>
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-slate-600">
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Notifications Dropdown */}
        {showNotifications && (
          <div className="absolute right-0 md:right-32 top-16 w-full md:w-80 bg-white border border-slate-200 shadow-xl rounded-b-2xl md:rounded-2xl z-50 overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-100 p-4 flex justify-between items-center">
              <h4 className="font-bold text-slate-900">Notifications</h4>
              <button className="text-xs text-blue-600 font-bold hover:underline">Mark all read</button>
            </div>
            <div className="max-h-96 overflow-y-auto">
              <div className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer flex space-x-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0"><Package className="w-4 h-4"/></div>
                <div>
                  <p className="text-sm text-slate-900 font-medium">Order <strong>#ORD-9021</strong> has been shipped.</p>
                  <p className="text-xs text-slate-500 mt-1">10 minutes ago</p>
                </div>
              </div>
              <div className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer flex space-x-3 bg-blue-50/50">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><DollarSign className="w-4 h-4"/></div>
                <div>
                  <p className="text-sm text-slate-900 font-medium">Price drop! <strong>Ergonomic Chair</strong> is now $199.</p>
                  <p className="text-xs text-slate-500 mt-1">1 hour ago</p>
                </div>
              </div>
              <div className="p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer flex space-x-3 bg-blue-50/50">
                <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center flex-shrink-0"><MessageSquare className="w-4 h-4"/></div>
                <div>
                  <p className="text-sm text-slate-900 font-medium">New message from <strong>TechElectro Store</strong>.</p>
                  <p className="text-xs text-slate-500 mt-1">2 hours ago</p>
                </div>
              </div>
            </div>
            <div className="p-3 text-center border-t border-slate-100 bg-slate-50">
              <button className="text-sm font-bold text-blue-600 hover:underline">View All Settings</button>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-4 shadow-lg absolute w-full left-0">
            <div className="relative">
              <input
                type="text"
                placeholder="Ask AI or search products..."
                className="w-full pl-10 pr-16 py-2 border-2 border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 bg-slate-50"
              />
              <Sparkles className="absolute left-3 top-2.5 h-5 w-5 text-blue-500" />
              <div className="absolute right-2 top-2 flex items-center space-x-1">
                <button className="text-slate-400 hover:text-blue-600"><Mic className="w-4 h-4"/></button>
                <button className="text-slate-400 hover:text-blue-600"><Camera className="w-4 h-4"/></button>
              </div>
            </div>
            <div className="flex flex-col space-y-3">
              <a href="/stores" className="text-left font-semibold text-slate-700 py-2 border-b border-slate-100">Stores Directory</a>
              <button onClick={() => navigateTo('seller-dashboard')} className="text-left font-semibold text-slate-700 py-2 border-b border-slate-100">Seller Dashboard</button>
              <button onClick={() => navigateTo('admin-dashboard')} className="text-left font-semibold text-slate-700 py-2 border-b border-slate-100">Admin Dashboard</button>
              <button onClick={() => navigateTo('buyer-dashboard')} className="text-left font-semibold text-slate-700 py-2 border-b border-slate-100">Wishlist & Account</button>
              {!firebaseUser ? (
              <button onClick={() => navigateTo('login')} className="text-left font-semibold text-blue-600 py-2 border-b border-slate-100">Login / Register</button>
            ) : (
              <div className="flex flex-col border-b border-slate-100 py-2">
                <span className="text-left font-bold text-slate-700 mb-2 truncate">
                  {firebaseUser.displayName || firebaseUser.email || 'User'}
                </span>
                <button onClick={handleLogout} className="text-left font-semibold text-red-600">
                  Sign Out
                </button>
              </div>
            )}
              <button onClick={() => navigateTo('messages')} className="text-left font-semibold text-slate-700 py-2 border-t border-slate-100 mt-2 pt-4">Messages</button>
              <button onClick={() => navigateTo('settings')} className="text-left font-semibold text-slate-700 py-2 border-t border-slate-100">Settings</button>
            </div>
          </div>
        )}
      </header>

      {/* PWA Install Prompt */}
      {showInstallPrompt && (
        <div className="bg-blue-600 text-white px-4 py-3 flex justify-between items-center sm:hidden">
          <div className="flex items-center space-x-3">
            <div className="bg-white p-2 rounded-lg"><Smartphone className="w-5 h-5 text-blue-600" /></div>
            <div>
              <p className="text-sm font-bold leading-tight">Install WorldMarket App</p>
              <p className="text-xs text-blue-200">Faster, lighter, works offline</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button className="bg-white text-blue-600 text-xs font-bold px-3 py-1.5 rounded-full shadow-sm" onClick={() => setShowInstallPrompt(false)}>Install</button>
            <button className="text-blue-200 hover:text-white" onClick={() => setShowInstallPrompt(false)}><X className="w-4 h-4" /></button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-grow">
        {currentView === 'home' && <HomeView onProductClick={(id) => navigateTo('product', id)} />}
        {currentView === 'product' && <ProductView onBack={() => navigateTo('home')} />}
        {currentView === 'seller-dashboard' && <SellerDashboard />}
        {currentView === 'admin-dashboard' && <AdminDashboard />}
        {currentView === 'login' && <LoginView onLoginSuccess={() => navigateTo('home')} />}
        {currentView === 'messages' && <MessagesView />}
        {currentView === 'settings' && <SettingsView />}
        {currentView === 'help-center' && <HelpCenterView />}
        {currentView === 'buyer-dashboard' && <BuyerDashboard onBack={() => navigateTo('home')} />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-black text-blue-600 mb-4 tracking-tight">WorldMarket</h3>
            <p className="text-sm text-slate-500 leading-relaxed">The premier global marketplace connecting buyers and sellers worldwide. Founded by SK Anisur Rahaman.</p>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-4 uppercase tracking-wider text-xs">For Buyers</h4>
            <ul className="space-y-3 text-sm text-slate-500 font-medium">
              <li><a href="#" className="hover:text-blue-600 transition-colors">Track Order</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Return Policy</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Shipping Info</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors" onClick={(e) => { e.preventDefault(); navigateTo('help-center'); }}>Help Center</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-4 uppercase tracking-wider text-xs">For Sellers</h4>
            <ul className="space-y-3 text-sm text-slate-500 font-medium">
              <li><a href="#" className="hover:text-blue-600 transition-colors" onClick={(e) => { e.preventDefault(); navigateTo('seller-dashboard'); }}>Seller Dashboard</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Selling Policies</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Fees & Commission</a></li>
              <li><a href="#" className="hover:text-blue-600 transition-colors">Seller Protection</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-slate-900 mb-4 uppercase tracking-wider text-xs">Payment Methods</h4>
            <div className="flex flex-wrap gap-2 text-xs font-bold text-slate-600">
              <span className="px-3 py-1.5 border-2 border-slate-200 rounded-lg bg-slate-50">Stripe</span>
              <span className="px-3 py-1.5 border-2 border-slate-200 rounded-lg bg-slate-50">PayPal</span>
              <span className="px-3 py-1.5 border-2 border-slate-200 rounded-lg bg-slate-50">Razorpay</span>
              <span className="px-3 py-1.5 border-2 border-slate-200 rounded-lg bg-slate-50">UPI</span>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-200 text-sm text-slate-400 text-center flex flex-col md:flex-row justify-between items-center font-medium">
          <p>© 2026 WorldMarket. All rights reserved.</p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

// --- Views ---



function HomeView({ onProductClick }: { onProductClick: (id: number) => void }) {
  const [dbProducts, setDbProducts] = useState<any[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Filters
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 5000]);
  const [selectedCondition, setSelectedCondition] = useState<string>("");
  const [onlyDiscounted, setOnlyDiscounted] = useState(false);
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [minRating, setMinRating] = useState(0);
  const [availability, setAvailability] = useState(""); // In Stock, Pre-order
  
  const filteredDbProducts = dbProducts.filter(p => {
    if (selectedCategory && p.category !== selectedCategory) return false;
    if (selectedCondition && p.condition !== selectedCondition) return false;
    if (onlyDiscounted && (!p.discountPercent || p.discountPercent <= 0)) return false;
    if (priceRange[0] !== undefined && priceRange[1] !== undefined && (p.price < priceRange[0] || p.price > priceRange[1])) return false;
    if (selectedBrand && p.brand !== selectedBrand) return false;
    if (selectedCountry && p.coo !== selectedCountry) return false;
    if (availability === 'In Stock' && (!p.stockQuantity || p.stockQuantity <= 0)) return false;
    // mock rating filter
    if (minRating > 0 && (p.rating || 0) < minRating) return false;
    if (searchQuery && !p.title?.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  useEffect(() => {
    async function load() {
       try {
         const products = await fetchProducts();
         setDbProducts(products);
       } catch (e) {
         console.error(e);
       } finally {
         setLoadingProducts(false);
       }
    }
    load();
  }, []);

  const categories = ["Electronics", "Fashion", "Home & Garden", "Sports", "Automotive", "Toys", "Beauty", "Art"];
  
  const featuredProducts = [
    { id: 1, title: "Wireless Noise-Cancelling Headphones", price: 299.99, rating: 4.8, reviews: 124, image: "https://picsum.photos/seed/headphones/400/400", seller: "TechElectro" },
    { id: 2, title: "Minimalist Automatic Watch", price: 159.00, rating: 4.5, reviews: 89, image: "https://picsum.photos/seed/watch/400/400", seller: "Timepieces Direct" },
    { id: 3, title: "Professional DSLR Camera", price: 1299.00, rating: 4.9, reviews: 432, image: "https://picsum.photos/seed/camera/400/400", seller: "PhotoPro" },
    { id: 4, title: "Ergonomic Office Chair", price: 249.50, rating: 4.6, reviews: 210, image: "https://picsum.photos/seed/chair/400/400", seller: "FurnishHome" },
    { id: 5, title: "Smart Home Security System", price: 199.99, rating: 4.7, reviews: 156, image: "https://picsum.photos/seed/security/400/400", seller: "SafeHouse" },
    { id: 6, title: "Organic Cotton Bed Sheets", price: 89.00, rating: 4.4, reviews: 342, image: "https://picsum.photos/seed/sheets/400/400", seller: "SleepWell" },
    { id: 7, title: "Premium Yoga Mat", price: 45.00, rating: 4.8, reviews: 567, image: "https://picsum.photos/seed/yoga/400/400", seller: "ZenFitness" },
    { id: 8, title: "Stainless Steel Cookware Set", price: 349.00, rating: 4.7, reviews: 89, image: "https://picsum.photos/seed/cookware/400/400", seller: "KitchenMaster" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex gap-8">
      {/* Sidebar Filters */}
      <div className="hidden lg:block w-64 flex-shrink-0 space-y-6 border-r-2 border-slate-100 pr-6">
        <div>
          <h3 className="font-black text-slate-900 mb-4 flex items-center"><Filter className="w-5 h-5 mr-2"/> Filters</h3>
        </div>
        
        <div className="space-y-3">
          <h4 className="font-bold text-slate-700 text-sm">Category</h4>
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium bg-white text-sm">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-slate-700 text-sm">Price Range</h4>
          <div className="flex items-center space-x-2">
            <input type="number" value={priceRange[0]} onChange={(e)=>setPriceRange([Number(e.target.value)||0, priceRange[1]])} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium text-sm" placeholder="Min" />
            <span className="text-slate-400 font-bold">-</span>
            <input type="number" value={priceRange[1]} onChange={(e)=>setPriceRange([priceRange[0], Number(e.target.value)||0])} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium text-sm" placeholder="Max" />
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-slate-700 text-sm">Brand</h4>
          <input type="text" value={selectedBrand} onChange={(e) => setSelectedBrand(e.target.value)} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium text-sm" placeholder="Any Brand" />
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-slate-700 text-sm">Location</h4>
          <input type="text" value={selectedCountry} onChange={(e) => setSelectedCountry(e.target.value)} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium text-sm mb-2" placeholder="Country" />
          <input type="text" value={selectedCity} onChange={(e) => setSelectedCity(e.target.value)} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium text-sm" placeholder="City" />
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-slate-700 text-sm">Condition</h4>
          <select value={selectedCondition} onChange={(e) => setSelectedCondition(e.target.value)} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium bg-white text-sm">
            <option value="">All Conditions</option>
            <option>New</option>
            <option>Like New</option>
            <option>Used - Good</option>
            <option>Refurbished</option>
          </select>
        </div>
        
        <div className="space-y-3">
          <h4 className="font-bold text-slate-700 text-sm">Rating</h4>
          <select value={minRating} onChange={(e) => setMinRating(Number(e.target.value))} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium bg-white text-sm">
            <option value={0}>Any Rating</option>
            <option value={4}>4+ Stars</option>
            <option value={3}>3+ Stars</option>
          </select>
        </div>

        <div className="space-y-3">
          <h4 className="font-bold text-slate-700 text-sm">Availability</h4>
          <select value={availability} onChange={(e) => setAvailability(e.target.value)} className="w-full p-2 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium bg-white text-sm">
            <option value="">Any</option>
            <option value="In Stock">In Stock</option>
            <option value="Pre-order">Pre-order</option>
          </select>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center space-x-3 text-sm font-bold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={onlyDiscounted} onChange={(e)=>setOnlyDiscounted(e.target.checked)} className="w-5 h-5 rounded border-2 border-slate-300 text-blue-600 focus:ring-blue-600" />
            <span>On Sale / Discounted</span>
          </label>
        </div>
        
        <div className="space-y-3">
          <label className="flex items-center space-x-3 text-sm font-bold text-slate-700 cursor-pointer">
            <input type="checkbox" checked={onlyVerified} onChange={(e)=>setOnlyVerified(e.target.checked)} className="w-5 h-5 rounded border-2 border-slate-300 text-blue-600 focus:ring-blue-600" />
            <span className="flex items-center">Verified Seller <Shield className="w-4 h-4 ml-1 text-blue-500" /></span>
          </label>
        </div>
      </div>
      
      <div className="flex-1">
      
        {/* Instant Search & Suggestions */}
        <div className="mb-8 relative">
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder="Search products, brands, or categories..." 
                className="w-full pl-12 pr-12 p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium text-lg shadow-sm transition-colors" 
              />
              <button className="absolute right-4 top-3.5 text-slate-400 hover:text-blue-600 transition-colors">
                <Mic className="w-5 h-5" />
              </button>
            </div>
            <button className="bg-blue-600 text-white font-bold px-6 py-3.5 rounded-xl hover:bg-blue-700 transition-colors shadow-sm">
              Search
            </button>
          </div>
          
          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-slate-100 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                <span>Trending Searches</span>
                <TrendingUp className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="flex flex-wrap gap-2 p-4">
                <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-bold rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">iPhone 15 Pro</span>
                <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-bold rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">Mechanical Keyboard</span>
                <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-bold rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">Nike Air Max</span>
                <span className="px-3 py-1.5 bg-blue-50 text-blue-700 text-sm font-bold rounded-lg cursor-pointer hover:bg-blue-100 transition-colors">Coffee Maker</span>
              </div>
              {searchQuery && (
                <>
                  <div className="p-4 bg-slate-50 border-y border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <span>Suggestions for &quot;{searchQuery}&quot;</span>
                  </div>
                  <div className="p-2">
                    {['Headphones', 'Laptop', 'Smartphone'].filter(s => s.toLowerCase().includes(searchQuery.toLowerCase())).map(s => (
                      <div key={s} className="px-4 py-2 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center text-sm font-medium text-slate-700 transition-colors">
                        <Search className="w-4 h-4 mr-3 text-slate-400" />
                        {s}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

      {/* Categories Bar */}
      <div className="flex overflow-x-auto pb-4 mb-8 space-x-4 hide-scrollbar">
        {categories.map((category) => (
          <button 
            key={category}
            onClick={() => setSelectedCategory(category === selectedCategory ? "" : category)}
            className={`whitespace-nowrap px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-sm ${selectedCategory === category ? 'bg-slate-900 text-white scale-105' : 'bg-white border-2 border-slate-100 text-slate-600 hover:border-slate-300'}`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* DB Products Grid */}
      <div className="mb-12">
        <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
          Marketplace Listings
          {loadingProducts && <span className="ml-4 text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full animate-pulse">Loading...</span>}
        </h2>
        {filteredDbProducts.length === 0 && !loadingProducts ? (
          <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center">
             <Package className="w-12 h-12 text-slate-300 mx-auto mb-4" />
             <h3 className="text-lg font-bold text-slate-900 mb-1">No products found</h3>
             <p className="text-slate-500 text-sm">Try adjusting your filters or search query.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDbProducts.map((product) => (
              <div key={product.id} onClick={() => onProductClick(product.id)} className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden hover:shadow-xl hover:border-blue-100 transition-all cursor-pointer group flex flex-col h-full">
                <div className="relative aspect-square overflow-hidden bg-slate-50">
                  <img loading="lazy" src={(product.imageUrls && product.imageUrls.length > 0) ? product.imageUrls[0] : "https://picsum.photos/seed/placeholder/400/400"} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  {product.discountPercent > 0 && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-black px-2.5 py-1 rounded-lg uppercase tracking-wider">
                      {product.discountPercent}% OFF
                    </div>
                  )}
                  <button className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full text-slate-400 hover:text-red-500 hover:scale-110 transition-all shadow-sm">
                    <Heart className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <div className="text-xs font-bold text-blue-600 mb-2 uppercase tracking-wider">{product.category}</div>
                  <h3 className="font-bold text-slate-900 leading-tight mb-3 line-clamp-2">{product.title}</h3>
                  <div className="flex items-center mb-4">
                    <div className="flex text-yellow-400 mr-2">
                      <Star className="w-4 h-4 fill-current" />
                    </div>
                    <span className="text-sm font-bold text-slate-700">{(product.rating || 0).toFixed(1)} <span className="text-slate-400 font-medium">({product.reviews || 0})</span></span>
                  </div>
                  <div className="mt-auto flex items-end justify-between">
                    <div>
                      {product.discountPercent > 0 && <div className="text-xs text-slate-400 font-bold line-through mb-0.5">${product.originalPrice}</div>}
                      <div className="text-xl font-black text-slate-900">${product.price}</div>
                    </div>
                    <div className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                      <CheckCircle2 className="w-3 h-3 mr-1" /> Verified
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommended Section (Static Mock) */}
      <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center">
        Recommended For You
        <Sparkles className="w-5 h-5 ml-2 text-amber-500" />
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {featuredProducts.map((product) => (
          <div key={product.id} className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden hover:shadow-xl hover:border-blue-100 transition-all cursor-pointer group flex flex-col h-full">
            <div className="relative aspect-square overflow-hidden bg-slate-50">
              <img loading="lazy" src={product.image} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              <button className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur rounded-full text-slate-400 hover:text-red-500 hover:scale-110 transition-all shadow-sm">
                <Heart className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 flex flex-col flex-1">
              <h3 className="font-bold text-slate-900 leading-tight mb-3 line-clamp-2">{product.title}</h3>
              <div className="flex items-center mb-4">
                <div className="flex text-yellow-400 mr-2">
                  <Star className="w-4 h-4 fill-current" />
                </div>
                <span className="text-sm font-bold text-slate-700">{product.rating} <span className="text-slate-400 font-medium">({product.reviews})</span></span>
              </div>
              <div className="mt-auto">
                <div className="text-xl font-black text-slate-900">${product.price.toFixed(2)}</div>
                <p className="text-xs text-slate-500 font-medium mt-2">Sold by <span className="font-bold text-slate-700">{product.seller}</span></p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      </div>
    </div>
  );
}



function BuyerDashboard({ onBack }: { onBack: () => void }) {
  const [activeTab, setActiveTab] = useState<'wishlist' | 'orders' | 'wallet' | 'favorites'>('wishlist');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
      {/* Sidebar */}
      <div className="w-full lg:w-72 flex-shrink-0">
        <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-6 border-b-2 border-slate-100 bg-slate-50">
            <h2 className="text-xl font-black text-slate-900 flex items-center">
              <User className="w-6 h-6 mr-3 text-blue-600" />
              My Account
            </h2>
          </div>
          <nav className="flex flex-col p-2">
            <button onClick={() => setActiveTab('wishlist')} className={`px-6 py-3.5 flex items-center text-sm transition-colors ${activeTab === 'wishlist' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
              <Heart className={`w-5 h-5 mr-4 ${activeTab === 'wishlist' ? '' : 'text-slate-400'}`} /> Wishlist & Saved
            </button>
            <button onClick={() => setActiveTab('orders')} className={`px-6 py-3.5 flex items-center text-sm transition-colors ${activeTab === 'orders' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
              <Package className={`w-5 h-5 mr-4 ${activeTab === 'orders' ? '' : 'text-slate-400'}`} /> Purchase History
            </button>
            <button onClick={() => setActiveTab('wallet')} className={`px-6 py-3.5 flex items-center text-sm transition-colors ${activeTab === 'wallet' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
              <DollarSign className={`w-5 h-5 mr-4 ${activeTab === 'wallet' ? '' : 'text-slate-400'}`} /> My Wallet
            </button>
            <button onClick={() => setActiveTab('favorites')} className={`px-6 py-3.5 flex items-center text-sm transition-colors ${activeTab === 'favorites' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
              <Star className={`w-5 h-5 mr-4 ${activeTab === 'favorites' ? '' : 'text-slate-400'}`} /> Favorite Stores
            </button>
            <button onClick={onBack} className="px-6 py-3.5 flex items-center text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors mt-2 border-t-2 border-slate-100">
              <span className="mr-4">←</span> Back to Shop
            </button>
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1">
        {activeTab === 'wishlist' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-slate-900">Wishlist & Saved for Later</h2>
            </div>
            <div className="bg-white p-12 rounded-2xl border-2 border-slate-100 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Heart className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-black text-slate-900 mb-2">Your wishlist is empty</h3>
              <p className="text-slate-500 font-medium max-w-md mx-auto mb-6">Explore our marketplace and tap the heart icon to save items for later or track price drops.</p>
              <button onClick={onBack} className="bg-blue-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-blue-700 transition-colors">Start Shopping</button>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">Purchase History</h2>
            <div className="bg-white rounded-2xl border-2 border-slate-100 overflow-hidden">
              <div className="p-8 text-center flex flex-col items-center border-b-2 border-slate-100">
                 <Package className="w-12 h-12 text-slate-300 mb-4" />
                 <h3 className="text-lg font-black text-slate-900 mb-1">No orders yet</h3>
                 <p className="text-slate-500 font-medium">When you buy items, they will appear here for easy reordering.</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'wallet' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">My Wallet</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 shadow-md text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-20">
                  <DollarSign className="w-24 h-24" />
                </div>
                <p className="text-blue-200 font-bold uppercase tracking-wider mb-2 text-sm">Wallet Balance</p>
                <h3 className="text-4xl font-black mb-1">$0.00</h3>
                <p className="text-blue-100 text-sm font-medium mb-6">Use balance for quick checkout</p>
                <button className="bg-white text-blue-600 font-black py-2.5 px-6 rounded-xl hover:bg-blue-50 transition-colors shadow-sm">
                  + Add Funds
                </button>
              </div>
              <div className="bg-white rounded-2xl border-2 border-slate-100 p-6 flex flex-col justify-center shadow-sm">
                <h4 className="font-bold text-slate-900 mb-2 flex items-center"><Shield className="w-5 h-5 mr-2 text-green-500" /> Secure Payments</h4>
                <p className="text-sm text-slate-500 font-medium mb-4">Top up your wallet using credit card, PayPal, or UPI for faster, fee-free checkouts on the platform.</p>
                <div className="flex space-x-2">
                   <div className="h-8 w-12 bg-slate-100 rounded border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400">VISA</div>
                   <div className="h-8 w-12 bg-slate-100 rounded border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400">UPI</div>
                   <div className="h-8 w-12 bg-slate-100 rounded border border-slate-200 flex items-center justify-center text-[10px] font-black text-slate-400">PAYPAL</div>
                </div>
              </div>
            </div>
            
            <h3 className="text-lg font-black text-slate-900 mt-8 mb-4">Transaction History</h3>
            <div className="bg-white rounded-2xl border-2 border-slate-100 p-8 text-center text-slate-500 font-medium">
              No transactions yet.
            </div>
          </div>
        )}

        {activeTab === 'favorites' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">Favorite Stores</h2>
            <div className="bg-white rounded-2xl border-2 border-slate-100 p-8 text-center text-slate-500 font-medium">
              You haven&apos;t followed any stores yet. 
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


function ProductView({ onBack }: { onBack: () => void }) {
  const [activeTab, setActiveTab] = useState<'description' | 'specifications' | 'reviews'>('description');
  const [activeImage, setActiveImage] = useState(0);
  const images = [
    "https://picsum.photos/seed/product1a/800/800",
    "https://picsum.photos/seed/product1b/800/800",
    "https://picsum.photos/seed/product1c/800/800",
    "https://picsum.photos/seed/product1d/800/800",
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={onBack} className="text-sm font-bold text-slate-500 hover:text-blue-600 mb-8 flex items-center transition-colors">
        ← Back to Search
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
        {/* Images */}
        <div className="flex flex-col space-y-4">
          <div className="aspect-square bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 relative group">
            <img loading="lazy" src={images[activeImage]} alt="Product" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-zoom-in" />
            <div className="absolute bottom-4 right-4 flex space-x-2">
              <button className="bg-white/90 text-slate-700 p-2 rounded-xl shadow-sm hover:text-blue-600 transition-colors tooltip" title="360° View">
                <Activity className="w-5 h-5" />
              </button>
              <button className="bg-white/90 text-slate-700 p-2 rounded-xl shadow-sm hover:text-blue-600 transition-colors tooltip" title="Product Video">
                <ImageIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="flex space-x-4 overflow-x-auto pb-2">
            {images.map((img, idx) => (
              <button 
                key={idx} 
                onClick={() => setActiveImage(idx)}
                className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden border-2 ${activeImage === idx ? 'border-blue-600 ring-2 ring-blue-600 ring-offset-2' : 'border-transparent'} transition-all`}
              >
                <img loading="lazy" src={img} alt={`Thumbnail ${idx}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-black tracking-widest uppercase text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-100">Electronics</span>
            <div className="flex space-x-3">
              <button className="p-3 text-slate-500 hover:text-blue-600 bg-white border-2 border-slate-200 hover:border-blue-200 hover:bg-blue-50 rounded-xl transition-colors" title="Compare"><Activity className="h-5 w-5" /></button>
              <button className="p-3 text-slate-500 hover:text-red-500 bg-white border-2 border-slate-200 hover:border-red-200 hover:bg-red-50 rounded-xl transition-colors"><Heart className="h-5 w-5" /></button>
              <button className="p-3 text-slate-500 hover:text-red-600 bg-white border-2 border-slate-200 hover:border-red-200 hover:bg-red-50 rounded-xl transition-colors" title="Report Listing"><AlertTriangle className="h-5 w-5" /></button>
            </div>
          </div>
          
          <h1 className="text-4xl font-black text-slate-900 mb-4 leading-tight tracking-tight">Wireless Noise-Cancelling Headphones Pro</h1>
          
          <div className="flex items-center space-x-4 mb-8">
            <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-lg border border-yellow-100">
              <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
              <span className="ml-1.5 font-bold text-yellow-700">4.8</span>
            </div>
            <span className="text-sm font-semibold text-slate-500 underline decoration-slate-300 underline-offset-4">124 Reviews</span>
            <span className="text-slate-300">•</span>
            <span className="text-emerald-600 font-bold flex items-center text-sm"><Shield className="w-4 h-4 mr-1.5"/> In Stock (42)</span>
          </div>

          <div className="mb-8 p-6 bg-slate-50 rounded-2xl border-2 border-slate-100">
            <div className="flex items-end mb-2 space-x-3">
              <span className="text-5xl font-black text-slate-900 tracking-tighter">$199.99</span>
              <span className="text-2xl font-bold text-slate-400 line-through mb-1">$299.99</span>
              <span className="bg-red-100 text-red-700 text-sm font-bold px-2.5 py-1 rounded-lg mb-1.5">-33%</span>
            </div>
            <p className="text-sm font-medium text-slate-500 flex items-center"><DollarSign className="w-4 h-4 mr-1 text-slate-400"/> Price includes platform commission. No hidden fees.</p>
          </div>

          {/* Variants */}
          <div className="mb-8 space-y-5">
            <div>
              <h4 className="font-bold text-sm mb-3 text-slate-900 uppercase tracking-wider">Color</h4>
              <div className="flex space-x-4">
                <button className="w-10 h-10 rounded-full bg-slate-900 ring-2 ring-offset-2 ring-blue-600 transition-all"></button>
                <button className="w-10 h-10 rounded-full bg-slate-100 border-2 border-slate-200 hover:ring-2 hover:ring-offset-2 hover:ring-slate-300 transition-all"></button>
                <button className="w-10 h-10 rounded-full bg-blue-900 border-2 border-slate-200 hover:ring-2 hover:ring-offset-2 hover:ring-slate-300 transition-all"></button>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-10">
            <button className="flex-1 bg-blue-600 text-white font-black py-4 px-6 rounded-2xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 text-lg">
              Buy Now
            </button>
            <button className="flex-1 bg-white text-slate-900 border-2 border-slate-200 font-black py-4 px-6 rounded-2xl hover:border-slate-900 transition-colors flex items-center justify-center text-lg">
              <ShoppingCart className="mr-2 h-6 w-6" /> Add to Cart
            </button>
          </div>

          {/* Seller Info */}
          <div className="border-2 border-slate-100 rounded-2xl p-5 mb-8 bg-white hover:border-blue-100 transition-colors group cursor-pointer">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center space-x-4">
                <img loading="lazy" src="https://picsum.photos/seed/seller1/100/100" alt="Seller" className="w-14 h-14 rounded-full border border-slate-200" />
                <div>
                  <h4 className="font-bold text-slate-900 flex items-center text-lg">
                    TechElectro Store
                    <span className="ml-2 bg-blue-100 text-blue-700 text-[10px] font-black px-2 py-0.5 rounded-md flex items-center uppercase tracking-wider">
                      <Shield className="w-3 h-3 mr-1" /> Verified
                    </span>
                  </h4>
                  <div className="flex items-center mt-1 space-x-3 text-sm font-medium text-slate-500">
                    <span className="flex items-center text-slate-700 font-bold bg-slate-100 px-2 py-0.5 rounded-md"><Star className="w-3 h-3 text-yellow-500 mr-1"/> Platinum Seller</span>
                    <span>•</span>
                    <span className="flex items-center"><MapPin className="w-4 h-4 mr-1"/> New York, US</span>
                  </div>
                </div>
              </div>
              <button className="text-blue-600 font-bold px-4 py-2 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors">
                Follow
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
              <div className="text-center">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Reputation</p>
                <p className="text-lg font-black text-slate-900">98%</p>
              </div>
              <div className="text-center border-l border-r border-slate-100">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Response Time</p>
                <p className="text-lg font-black text-slate-900">&lt; 1hr</p>
              </div>
              <div className="text-center">
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Followers</p>
                <p className="text-lg font-black text-slate-900">12.4k</p>
              </div>
            </div>
            <div className="mt-4 flex space-x-2">
              <button className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-2 rounded-xl text-sm transition-colors border border-slate-200">Visit Store</button>
              <button className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold py-2 rounded-xl text-sm transition-colors border border-slate-200">Ask Question</button>
            </div>
          </div>

          {/* Logistics */}
          <div className="space-y-4 border-t-2 border-slate-100 pt-8">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center p-3 bg-green-50 border border-green-100 rounded-xl">
                <Shield className="w-5 h-5 text-green-600 mr-2 flex-shrink-0" />
                <span className="text-xs font-bold text-green-700 leading-tight">Secure Checkout</span>
              </div>
              <div className="flex items-center p-3 bg-blue-50 border border-blue-100 rounded-xl">
                <CheckCircle2 className="w-5 h-5 text-blue-600 mr-2 flex-shrink-0" />
                <span className="text-xs font-bold text-blue-700 leading-tight">Money Back Guarantee</span>
              </div>
            </div>

            <div className="flex items-start bg-slate-50 p-4 rounded-xl">
              <Truck className="w-6 h-6 text-slate-700 mr-4 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-slate-900">Worldwide Shipping Available</h4>
                <p className="text-sm font-medium text-slate-500 mt-1">Estimated delivery: 3-5 business days. Ships from New York, US.</p>
              </div>
            </div>
            <div className="flex items-start bg-slate-50 p-4 rounded-xl">
              <Activity className="w-6 h-6 text-slate-700 mr-4 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-slate-900">30-Day Return Policy</h4>
                <p className="text-sm font-medium text-slate-500 mt-1">Get a full refund if the item is not as described or defective.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* Description & Reviews */}
      <div className="mt-16 border-t-2 border-slate-100 pt-12">
        <div className="flex space-x-8 border-b-2 border-slate-100 mb-8 overflow-x-auto pb-1 scrollbar-hide">
          <button onClick={() => setActiveTab('description')} className={`pb-4 text-lg font-black whitespace-nowrap transition-colors ${activeTab === 'description' ? 'text-blue-600 border-b-4 border-blue-600' : 'text-slate-400 hover:text-slate-900'}`}>Description</button>
          <button onClick={() => setActiveTab('specifications')} className={`pb-4 text-lg font-black whitespace-nowrap transition-colors ${activeTab === 'specifications' ? 'text-blue-600 border-b-4 border-blue-600' : 'text-slate-400 hover:text-slate-900'}`}>Specifications</button>
          <button onClick={() => setActiveTab('reviews')} className={`pb-4 text-lg font-black whitespace-nowrap transition-colors ${activeTab === 'reviews' ? 'text-blue-600 border-b-4 border-blue-600' : 'text-slate-400 hover:text-slate-900'}`}>Reviews (124)</button>
        </div>
        
        {activeTab === 'description' && (
          <div className="prose max-w-none text-slate-600 font-medium leading-relaxed">
            <p>Experience audio like never before with our premium Wireless Noise-Cancelling Headphones Pro. Designed for audiophiles and everyday commuters alike, these headphones deliver crystal-clear highs, deep bass, and an immersive soundstage.</p>
            <ul className="mt-6 space-y-3 list-disc pl-5">
              <li>Industry-leading active noise cancellation</li>
              <li>Up to 30 hours of battery life on a single charge</li>
              <li>Multipoint connection for seamless device switching</li>
              <li>Built-in microphones for clear voice calls</li>
              <li>Premium comfort with memory foam ear cushions</li>
            </ul>
          </div>
        )}

        {activeTab === 'specifications' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-6 text-sm font-medium text-slate-600">
            <div className="flex justify-between border-b border-slate-100 pb-3">
              <span className="text-slate-400 font-bold">Brand</span>
              <span className="text-slate-900">TechElectro</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-3">
              <span className="text-slate-400 font-bold">Model Name</span>
              <span className="text-slate-900">Pro X1</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-3">
              <span className="text-slate-400 font-bold">Color</span>
              <span className="text-slate-900">Matte Black</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-3">
              <span className="text-slate-400 font-bold">Form Factor</span>
              <span className="text-slate-900">Over Ear</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-3">
              <span className="text-slate-400 font-bold">Connectivity</span>
              <span className="text-slate-900">Bluetooth 5.3</span>
            </div>
            <div className="flex justify-between border-b border-slate-100 pb-3">
              <span className="text-slate-400 font-bold">Weight</span>
              <span className="text-slate-900">250g</span>
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-1 border-2 border-slate-100 p-6 rounded-2xl bg-slate-50 h-fit">
              <h3 className="font-black text-slate-900 mb-6 tracking-tight text-xl">Customer Reviews</h3>
              <div className="flex items-center space-x-4 mb-6">
                <span className="text-5xl font-black text-slate-900">4.8</span>
                <div>
                  <div className="flex text-yellow-500 mb-1">
                    <Star className="w-5 h-5 fill-yellow-500"/>
                    <Star className="w-5 h-5 fill-yellow-500"/>
                    <Star className="w-5 h-5 fill-yellow-500"/>
                    <Star className="w-5 h-5 fill-yellow-500"/>
                    <Star className="w-5 h-5 fill-yellow-500 opacity-50"/>
                  </div>
                  <span className="text-sm font-semibold text-slate-500">Based on 124 reviews</span>
                </div>
              </div>

              <div className="space-y-3 mb-8">
                {[
                  { star: 5, percentage: 80, count: 99 },
                  { star: 4, percentage: 12, count: 15 },
                  { star: 3, percentage: 5, count: 6 },
                  { star: 2, percentage: 2, count: 2 },
                  { star: 1, percentage: 1, count: 2 },
                ].map((row) => (
                  <div key={row.star} className="flex items-center text-sm font-medium text-slate-600">
                    <span className="w-3">{row.star}</span>
                    <Star className="w-3 h-3 mx-1.5 text-yellow-500 fill-yellow-500" />
                    <div className="flex-1 h-2.5 mx-3 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-yellow-500 rounded-full" style={{ width: `${row.percentage}%` }}></div>
                    </div>
                    <span className="w-8 text-right text-slate-400">{row.count}</span>
                  </div>
                ))}
              </div>

              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-xl transition-colors shadow-lg shadow-blue-200">
                Write a Review
              </button>
            </div>

            <div className="lg:col-span-2 space-y-6">
              {[1, 2, 3].map((_, idx) => (
                <div key={idx} className="border-b border-slate-100 pb-6 last:border-0">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                        {String.fromCharCode(65 + idx)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">Verified Buyer {idx + 1}</p>
                        <div className="flex text-yellow-500 mt-0.5">
                          <Star className="w-3 h-3 fill-yellow-500"/>
                          <Star className="w-3 h-3 fill-yellow-500"/>
                          <Star className="w-3 h-3 fill-yellow-500"/>
                          <Star className="w-3 h-3 fill-yellow-500"/>
                          <Star className="w-3 h-3 fill-yellow-500"/>
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-slate-400">2 days ago</span>
                  </div>
                  <h4 className="font-bold text-slate-900 mb-2">Incredible sound and comfort!</h4>
                  <p className="text-sm text-slate-600 font-medium leading-relaxed">
                    These headphones are exactly what I was looking for. The noise cancellation is top-notch, blocking out all the noise on my daily commute. The battery life is also incredible. Highly recommended!
                  </p>
                  {idx === 0 && (
                    <div className="flex mt-4 space-x-3">
                      <div className="w-20 h-20 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                        <img loading="lazy" src="https://picsum.photos/seed/review1/200/200" alt="Review User Image" className="w-full h-full object-cover" />
                      </div>
                      <div className="w-20 h-20 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 relative group cursor-pointer">
                        <img loading="lazy" src="https://picsum.photos/seed/review2/200/200" alt="Review User Video" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                          <div className="w-6 h-6 rounded-full bg-white/80 flex items-center justify-center pl-0.5">
                            <div className="w-0 h-0 border-t-[4px] border-t-transparent border-l-[6px] border-l-slate-900 border-b-[4px] border-b-transparent"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div className="mt-4 flex items-center space-x-4 text-xs font-bold text-slate-400">
                    <button className="hover:text-blue-600 flex items-center transition-colors"><Activity className="w-3 h-3 mr-1" /> Helpful (12)</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Frequently Bought Together */}
      <div className="mt-16 pt-12 border-t-2 border-slate-100">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-8">Frequently Bought Together</h2>
        <div className="flex flex-col md:flex-row items-center space-y-6 md:space-y-0 md:space-x-8 bg-slate-50 p-6 md:p-8 rounded-3xl border-2 border-slate-100">
          <div className="flex items-center space-x-4 w-full md:w-auto">
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-blue-600 bg-white shadow-sm flex-shrink-0">
              <img loading="lazy" src="https://picsum.photos/seed/product1a/800/800" alt="Main Product" className="w-full h-full object-cover" />
            </div>
            <div className="text-slate-400 font-black text-2xl">+</div>
            <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-slate-200 bg-white shadow-sm flex-shrink-0">
              <img loading="lazy" src="https://picsum.photos/seed/case/400/400" alt="Accessory" className="w-full h-full object-cover" />
            </div>
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-slate-900 mb-1">Premium Hard Shell Carrying Case</h4>
            <p className="text-sm font-medium text-slate-500 mb-3">Perfect protection for your headphones</p>
            <div className="flex items-center space-x-3">
              <span className="text-lg font-black text-slate-900">Total: $229.98</span>
              <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded-lg">Save $10.00</span>
            </div>
          </div>
          <button className="w-full md:w-auto bg-slate-900 hover:bg-blue-600 text-white font-bold py-3 px-8 rounded-xl transition-colors whitespace-nowrap">
            Add Both to Cart
          </button>
        </div>
      </div>

      {/* Similar Products */}
      <div className="mt-16">
        <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-8">Similar Products</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(idx => (
            <div key={`similar-${idx}`} className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden hover:border-blue-600 transition-colors cursor-pointer group flex flex-col shadow-sm hover:shadow-xl">
              <div className="relative aspect-square overflow-hidden bg-slate-50">
                <img loading="lazy" src={`https://picsum.photos/seed/similar${idx}/400/400`} alt="Similar Product" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              </div>
              <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-bold text-slate-900 line-clamp-1 mb-1 group-hover:text-blue-600 transition-colors text-sm">Alternative Headphones {idx}</h3>
                <div className="flex items-center space-x-1 mb-3">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span className="text-xs font-bold">4.{idx}</span>
                </div>
                <div className="mt-auto">
                  <span className="text-lg font-black text-slate-900">${150 + idx * 20}.00</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


function SellerDashboard() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'add-product' | 'customization' | 'verification'>('dashboard');
  
  // Product Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [subcategory, setSubcategory] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [tags, setTags] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [warranty, setWarranty] = useState('');
  const [coo, setCoo] = useState('');
  const [mfgDate, setMfgDate] = useState('');
  const [condition, setCondition] = useState('New');
  const [stockQuantity, setStockQuantity] = useState(1);
  const [moq, setMoq] = useState(1);
  const [productStatus, setProductStatus] = useState('Draft');
  
  // Pricing
  const [originalPrice, setOriginalPrice] = useState(0);
  const [price, setPrice] = useState(100);
  const [couponReady, setCouponReady] = useState(false);
  const [taxReady, setTaxReady] = useState(false);
  const [shippingCost, setShippingCost] = useState(0);
  
  const discountPercent = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  
  // Commission calculation
  const commissionRate = 0.05; // 5%
  const commission = price * commissionRate;
  const earnings = price - commission;
  
  // Media
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [videoFiles, setVideoFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const [agreed, setAgreed] = useState(false);
  const [publishing, setPublishing] = useState(false);
  
  const handleImageUpload = (e: any) => {
    if (e.target.files) {
       const files = Array.from(e.target.files) as File[];
       if (imageFiles.length + files.length > 20) {
         alert("Maximum 20 images allowed.");
         return;
       }
       setImageFiles([...imageFiles, ...files]);
    }
  };
  
  const handleVideoUpload = (e: any) => {
    if (e.target.files) {
       setVideoFiles([...videoFiles, ...Array.from(e.target.files) as File[]]);
    }
  };

  const handlePublish = async (e: any) => {
    e.preventDefault();
    setPublishing(true);
    try {
      const productData = {
        title, description, category, subcategory, brand, model, sku, barcode, tags, specifications, warranty, coo, mfgDate, condition, stockQuantity, moq, productStatus,
        originalPrice, price, discountPercent, couponReady, taxReady, shippingCost
      };
      
      await createProduct(productData, imageFiles, videoFiles);
      alert('Product published successfully!');
      setActiveTab('dashboard');
    } catch (err: any) {
      alert(err.message || 'Error publishing product');
    } finally {
      setPublishing(false);
    }
  };

  const renderNavItem = (id: string, Icon: any, label: string) => (
    <button key={id} onClick={() => setActiveTab(id as any)} className={`px-6 py-3.5 flex items-center text-sm transition-colors ${activeTab === id ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
      <Icon className={`w-5 h-5 mr-4 ${activeTab === id ? '' : 'text-slate-400'}`} /> {label}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
      {/* Sidebar */}
      <div className="w-full lg:w-72 flex-shrink-0">
        <div className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden shadow-sm">
          <div className="p-6 bg-slate-900 text-center relative overflow-hidden">
             <div className="absolute inset-0 opacity-20 bg-[url('https://picsum.photos/seed/pattern2/400/200')] bg-cover bg-center"></div>
             <div className="relative z-10">
              <img loading="lazy" src="https://picsum.photos/seed/seller1/100/100" className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-slate-800 shadow-xl" alt="Seller" />
              <h3 className="font-black text-white text-xl">TechElectro</h3>
              <p className="text-xs font-bold text-blue-400 flex items-center justify-center mt-2 uppercase tracking-wider"><Shield className="w-3.5 h-3.5 mr-1.5"/> Verified Seller</p>
             </div>
          </div>
          <nav className="flex flex-col py-4">
            {renderNavItem("dashboard", Package, "Dashboard")}
            {renderNavItem("add-product", Upload, "Add Product")}
            {renderNavItem("customization", Star, "Store Customization")}
            {renderNavItem("verification", BadgeCheck, "Verification")}
            {renderNavItem("wallet", DollarSign, "Wallet & Earnings")}
            {renderNavItem("wallet", DollarSign, "Wallet & Earnings")}
            <Link href="/store/techelectro" className="px-6 py-3.5 flex items-center text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"><Globe className="w-5 h-5 mr-4 text-slate-400" /> View Public Store</Link>
            <button className="px-6 py-3.5 flex items-center text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"><ShoppingCart className="w-5 h-5 mr-4 text-slate-400" /> Orders</button>
            <button className="px-6 py-3.5 flex items-center text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"><DollarSign className="w-5 h-5 mr-4 text-slate-400" /> Earnings</button>
          </nav>
        </div>
      </div>

      <div className="flex-1 space-y-8">
        
        {activeTab === 'verification' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">Business Verification</h2>
            <p className="text-slate-600">Submit your business documents to get the Verified Business badge on your store.</p>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Business Registration Document</label>
                  <input type="file" className="w-full border-2 border-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-600 transition-colors" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1">Identity Proof (Passport/ID)</label>
                  <input type="file" className="w-full border-2 border-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-600 transition-colors" />
                </div>
                <button className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors">Submit for Verification</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'customization' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-black text-slate-900">Store Customization</h2>
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Theme Color</label>
                  <div className="flex space-x-4">
                    <button className="w-10 h-10 rounded-full bg-blue-600 ring-2 ring-offset-2 ring-blue-600"></button>
                    <button className="w-10 h-10 rounded-full bg-emerald-600 hover:scale-110 transition-transform"></button>
                    <button className="w-10 h-10 rounded-full bg-purple-600 hover:scale-110 transition-transform"></button>
                    <button className="w-10 h-10 rounded-full bg-slate-800 hover:scale-110 transition-transform"></button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Banner Style</label>
                  <select className="w-full border-2 border-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-600">
                    <option>Full Width Image</option>
                    <option>Split Content</option>
                    <option>Minimal (Color only)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">About Section</label>
                  <textarea rows={4} className="w-full border-2 border-slate-200 rounded-xl p-3 focus:outline-none focus:border-blue-600" placeholder="Tell customers about your store..."></textarea>
                </div>
                <button className="bg-blue-600 text-white font-bold px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors">Save Changes</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between shadow-sm">
              <div className="flex items-center space-x-4 mb-4 md:mb-0">
                <div className="bg-yellow-100 p-3 rounded-xl text-yellow-700">
                  <Shield className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-yellow-900 tracking-tight">Seller Verification Required</h3>
                  <p className="text-sm font-medium text-yellow-700 mt-1">Submit your ID and business documents to get the Verified Badge.</p>
                </div>
              </div>
              <button className="w-full md:w-auto bg-yellow-500 text-yellow-950 font-black px-6 py-3 rounded-xl hover:bg-yellow-400 transition-colors shadow-sm">
                Verify Now
              </button>
            </div>
            
            {/* Store Performance */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border-2 border-slate-100 p-6 rounded-2xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-slate-500 uppercase tracking-wider text-xs">Total Revenue</h4>
                  <DollarSign className="w-5 h-5 text-emerald-500" />
                </div>
                <p className="text-3xl font-black text-slate-900 mb-1">$12,450.00</p>
                <p className="text-xs font-bold text-emerald-600 flex items-center"><Activity className="w-3 h-3 mr-1"/> +14% from last month</p>
              </div>
              <div className="bg-white border-2 border-slate-100 p-6 rounded-2xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-slate-500 uppercase tracking-wider text-xs">Active Orders</h4>
                  <Package className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-3xl font-black text-slate-900 mb-1">42</p>
                <p className="text-xs font-bold text-slate-400">12 pending shipment</p>
              </div>
              <div className="bg-white border-2 border-slate-100 p-6 rounded-2xl shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-slate-500 uppercase tracking-wider text-xs">Store Rating</h4>
                  <Star className="w-5 h-5 text-yellow-400" />
                </div>
                <p className="text-3xl font-black text-slate-900 mb-1">4.8</p>
                <p className="text-xs font-bold text-slate-400">Based on 124 reviews</p>
              </div>
            </div>
            
            {/* Seller Tools */}
            <div className="bg-white border-2 border-slate-100 rounded-2xl p-6 shadow-sm">
              <h3 className="font-black text-slate-900 text-lg mb-4">Seller Tools</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                <button className="p-4 border-2 border-slate-100 rounded-xl hover:border-blue-600 transition-colors flex flex-col items-center justify-center text-center">
                  <Package className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-xs font-bold text-slate-700">Bulk Edit Products</span>
                </button>
                <button className="p-4 border-2 border-slate-100 rounded-xl hover:border-blue-600 transition-colors flex flex-col items-center justify-center text-center">
                  <Package className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-xs font-bold text-slate-700">Duplicate Product</span>
                </button>
                <button className="p-4 border-2 border-slate-100 rounded-xl hover:border-blue-600 transition-colors flex flex-col items-center justify-center text-center">
                  <Archive className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-xs font-bold text-slate-700">Archive/Restore</span>
                </button>
                <button className="p-4 border-2 border-slate-100 rounded-xl hover:border-blue-600 transition-colors flex flex-col items-center justify-center text-center">
                  <Activity className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-xs font-bold text-slate-700">Performance Analytics</span>
                </button>
                <button className="p-4 border-2 border-slate-100 rounded-xl hover:border-blue-600 transition-colors flex flex-col items-center justify-center text-center">
                  <Bell className="w-6 h-6 text-slate-400 mb-2" />
                  <span className="text-xs font-bold text-slate-700">Inventory Alerts</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'add-product' && (
          <form className="space-y-10" onSubmit={handlePublish}>
            <div className="flex justify-between items-end border-b-2 border-slate-200 pb-6">
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Add New Product</h2>
                <p className="text-slate-500 font-medium mt-1">Fill in the details below to list your product on the global market.</p>
              </div>
            </div>

            {/* Product Media */}
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-slate-900 border-b-2 border-slate-100 pb-3">Product Media</h3>
              <p className="text-xs text-slate-500">Up to 20 images and multiple videos allowed.</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="col-span-2 aspect-[2/1] border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 hover:border-blue-400 transition-colors cursor-pointer group relative">
                  <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                  <div className="bg-white p-4 rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform"><ImageIcon className="w-8 h-8 text-blue-500" /></div>
                  <span className="text-sm font-bold text-slate-700">Drag & Drop Images</span>
                  <span className="text-xs font-medium text-slate-400 mt-1">or click to browse ({imageFiles.length}/20)</span>
                </div>
                
                <div className="col-span-2 aspect-[2/1] border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 hover:border-blue-400 transition-colors cursor-pointer group relative">
                  <input type="file" multiple accept="video/*" onChange={handleVideoUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                  <div className="bg-white p-4 rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform"><Video className="w-8 h-8 text-blue-500" /></div>
                  <span className="text-sm font-bold text-slate-700">Upload Videos</span>
                  <span className="text-xs font-medium text-slate-400 mt-1">({videoFiles.length} uploaded)</span>
                </div>
                
                {imageFiles.map((file, i) => (
                  <div key={i} className="aspect-square border-2 border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50 overflow-hidden relative">
                    <img loading="lazy" src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setImageFiles(imageFiles.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"><X className="w-3 h-3"/></button>
                  </div>
                ))}
              </div>
              {uploadProgress > 0 && (
                <div className="w-full bg-slate-200 rounded-full h-2.5 mt-4">
                  <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${uploadProgress}%` }}></div>
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-slate-900 border-b-2 border-slate-100 pb-3 flex justify-between items-center">
                <span>Information & Details</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Product Name</label>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" placeholder="e.g. Wireless Noise-Cancelling Headphones" />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Brand</label>
                  <input value={brand} onChange={(e) => setBrand(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Model</label>
                  <input value={model} onChange={(e) => setModel(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">SKU</label>
                  <input value={sku} onChange={(e) => setSku(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Barcode (Optional)</label>
                  <input value={barcode} onChange={(e) => setBarcode(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium bg-white">
                    <option>Electronics</option>
                    <option>Fashion</option>
                    <option>Home & Garden</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Subcategory</label>
                  <input value={subcategory} onChange={(e) => setSubcategory(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" placeholder="Detailed product description..."></textarea>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold text-slate-700 mb-2">Specifications</label>
                  <textarea value={specifications} onChange={(e) => setSpecifications(e.target.value)} rows={3} className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" placeholder="Technical specs..."></textarea>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tags</label>
                  <input value={tags} onChange={(e) => setTags(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" placeholder="Comma separated..." />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Condition</label>
                  <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium bg-white">
                    <option>New</option>
                    <option>Like New</option>
                    <option>Used</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Warranty</label>
                  <input value={warranty} onChange={(e) => setWarranty(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Country of Origin</label>
                  <input value={coo} onChange={(e) => setCoo(e.target.value)} type="text" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Stock Quantity</label>
                  <input value={stockQuantity} onChange={(e) => setStockQuantity(Number(e.target.value))} type="number" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Minimum Order Qty</label>
                  <input value={moq} onChange={(e) => setMoq(Number(e.target.value))} type="number" className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Product Status</label>
                  <select value={productStatus} onChange={(e) => setProductStatus(e.target.value)} className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium bg-white">
                    <option>Draft</option>
                    <option>Pending Review</option>
                    <option>Hidden</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-5">
              <h3 className="text-lg font-bold text-slate-900 border-b-2 border-slate-100 pb-3">Pricing & Logistics</h3>
              <div className="bg-slate-50 p-8 rounded-2xl border-2 border-slate-100">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-8">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-3">Original Price ($)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-3.5 text-slate-400 font-bold text-xl">$</span>
                        <input 
                          type="number" 
                          value={originalPrice}
                          onChange={(e) => setOriginalPrice(Number(e.target.value) || 0)}
                          className="w-full pl-10 p-4 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 text-xl font-bold transition-colors" 
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-3 flex justify-between">
                        Selling Price ($)
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-3.5 text-slate-400 font-bold text-xl">$</span>
                        <input 
                          type="number"
                          value={price}
                          onChange={(e) => setPrice(Number(e.target.value) || 0)}
                          className="w-full pl-10 p-4 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 text-2xl font-black transition-colors" 
                        />
                      </div>
                      {discountPercent > 0 && <p className="text-emerald-600 font-bold text-sm mt-2">{discountPercent}% OFF</p>}
                    </div>
                  </div>
                  
                  <div className="bg-white p-6 rounded-xl border-2 border-slate-100 shadow-sm space-y-4 h-fit">
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-slate-500">Platform Commission (5%)</span>
                      <span className="text-red-500 text-lg">-${commission.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t-2 border-slate-50">
                      <span className="font-black text-slate-900 uppercase tracking-wider text-sm">Seller Earnings</span>
                      <span className="text-3xl font-black text-emerald-600">${earnings.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t-2 border-slate-200">
                  <div>
                    <label className="flex items-center space-x-3 text-sm font-bold text-slate-700 cursor-pointer mb-2">
                      <input type="checkbox" checked={couponReady} onChange={(e) => setCouponReady(e.target.checked)} className="w-5 h-5 rounded border-2 border-slate-300 text-blue-600 focus:ring-blue-600" />
                      <span>Coupon Ready</span>
                    </label>
                  </div>
                  <div>
                    <label className="flex items-center space-x-3 text-sm font-bold text-slate-700 cursor-pointer mb-2">
                      <input type="checkbox" checked={taxReady} onChange={(e) => setTaxReady(e.target.checked)} className="w-5 h-5 rounded border-2 border-slate-300 text-blue-600 focus:ring-blue-600" />
                      <span>Tax Ready</span>
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Shipping Cost ($)</label>
                    <input type="number" value={shippingCost} onChange={(e) => setShippingCost(Number(e.target.value))} className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                  </div>
                </div>

                <div className="mt-8 flex items-start space-x-4 bg-blue-50/50 p-5 rounded-xl border-2 border-blue-100">
                  <input 
                    type="checkbox" 
                    id="agree"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-2 border-blue-300 text-blue-600 focus:ring-blue-600 cursor-pointer" 
                  />
                  <label htmlFor="agree" className="text-sm font-medium text-blue-900 leading-relaxed cursor-pointer">
                    I accept the platform commission structure and confirm that I have the right to sell this item. I agree to the <a href="#" className="font-bold underline hover:text-blue-700">Seller Terms & Conditions</a>.
                  </label>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4 pt-6 border-t-2 border-slate-100">
              <button type="button" onClick={() => setProductStatus('Draft')} className="px-8 py-3.5 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors">Save Draft</button>
              <button 
                type="submit"
                disabled={!agreed || publishing} 
                className="px-10 py-3.5 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-blue-200 text-lg"
              >
                {publishing ? 'Publishing...' : 'Publish Product'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}




function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [globalSettings, setGlobalSettings] = useState<any>({});

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') setData(await fetchAllUsers());
      else if (activeTab === 'sellers') setData(await fetchAllStores());
      else if (activeTab === 'products') setData(await fetchAllProducts());
      else if (activeTab === 'orders') setData(await fetchAllOrders());
      else if (activeTab === 'withdraw') setData(await fetchWithdrawRequests());
      else if (activeTab === 'transactions' || activeTab === 'commission') setData(await fetchTransactions());
      else if (activeTab === 'reports') setData(await fetchReports());
      else if (activeTab === 'categories') setData(await fetchCategories());
      else if (activeTab === 'coupons') setData(await fetchCoupons());
      else if (activeTab === 'banners') setData(await fetchBanners());
      else if (activeTab === 'settings') setGlobalSettings(await fetchSettings());
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (activeTab !== 'overview' && activeTab !== 'notifications') {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      loadData();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const metrics = [
    { title: "Total Users", value: "24,592", icon: Users, color: "text-blue-600", bg: "bg-blue-100", border: "border-blue-200" },
    { title: "Total Sellers", value: "3,142", icon: User, color: "text-purple-600", bg: "bg-purple-100", border: "border-purple-200" },
    { title: "Total Products", value: "142,890", icon: Package, color: "text-orange-600", bg: "bg-orange-100", border: "border-orange-200" },
    { title: "Commission Earnings", value: "$42,109", icon: DollarSign, color: "text-emerald-600", bg: "bg-emerald-100", border: "border-emerald-200" },
  ];

  const handleAction = async (action: string, id: string, payload?: any) => {
    try {
      if (action === 'updateUserRole') await updateUserRole(id, payload);
      else if (action === 'updateStoreStatus') await updateStoreStatus(id, payload);
      else if (action === 'updateProductStatus') await updateProductStatus(id, payload);
      else if (action === 'updateOrderStatus') await updateOrderStatus(id, payload);
      else if (action === 'updateWithdrawRequest') await updateWithdrawRequest(id, payload);
      else if (action === 'updateReportStatus') await updateReportStatus(id, payload);
      else if (action === 'deleteCategory') await deleteCategory(id);
      else if (action === 'deleteCoupon') await deleteCoupon(id);
      else if (action === 'deleteBanner') await deleteBanner(id);
      loadData();
    } catch (e) {
      console.error(e);
      alert('Action failed');
    }
  };

  const renderNavItem = (id: string, Icon: any, label: string) => (
    <button key={id} onClick={() => setActiveTab(id as any)} className={`px-6 py-4 flex items-center text-sm font-black text-left ${activeTab === id ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent transition-colors'}`}>
      <Icon className="w-5 h-5 mr-3" /> {label}
    </button>
  );

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-64px)] pb-12">
      <div className="bg-slate-900 text-white p-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <Shield className="h-8 w-8 text-blue-500" />
            <h1 className="text-2xl font-black tracking-tight">WorldMarket <span className="text-slate-400 font-medium">| Admin Portal</span></h1>
          </div>
          <div className="flex items-center space-x-4 text-sm font-medium">
            <span className="bg-slate-800 px-4 py-2 rounded-lg text-slate-300 border border-slate-700 flex items-center">
              <Sparkles className="w-4 h-4 text-blue-400 mr-2" /> AI System: <span className="text-emerald-400 ml-1 font-bold">Online</span>
            </span>
            <span className="bg-slate-800 px-4 py-2 rounded-lg text-slate-300 border border-slate-700">Owner: <strong className="text-white">SK Anisur Rahaman</strong></span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-64 flex-shrink-0">
          <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <nav className="flex flex-col py-2 h-[80vh] overflow-y-auto scrollbar-hide">
              {renderNavItem("overview", Activity, "Overview")}
              {renderNavItem("users", Users, "User Management")}
              {renderNavItem("sellers", Store, "Seller Management")}
              {renderNavItem("products", Package, "Product Approval")}
              {renderNavItem("orders", ShoppingCart, "Order Management")}
              {renderNavItem("commission", PieChart, "Commission")}
              {renderNavItem("withdraw", Banknote, "Withdraw Requests")}
              {renderNavItem("transactions", CreditCard, "Transactions")}
              {renderNavItem("reports", AlertTriangle, "Reports")}
              {renderNavItem("notifications", BellRing, "Notifications")}
              {renderNavItem("categories", List, "Categories")}
              {renderNavItem("coupons", Ticket, "Coupons")}
              {renderNavItem("banners", ImageIcon, "Banners")}
              {renderNavItem("settings", Settings, "App Settings")}
              {renderNavItem("wallet", DollarSign, "Platform Wallet")}
            </nav>
          </div>
        </div>

        <div className="flex-1 space-y-8">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((m, i) => (
                  <div key={i} className={`bg-white border-2 ${m.border} rounded-2xl p-6 shadow-sm flex items-center space-x-5`}>
                    <div className={`p-4 rounded-xl ${m.bg} ${m.color}`}>
                      <m.icon className="w-7 h-7" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-500 mb-1">{m.title}</p>
                      <p className="text-3xl font-black text-slate-900 tracking-tight">{m.value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-white border-2 border-slate-200 rounded-2xl p-6 shadow-sm text-center">
                <h3 className="font-black text-slate-900 text-lg mb-2">Welcome to Admin Dashboard</h3>
                <p className="text-slate-500 font-medium text-sm">Select a tab from the sidebar to manage different entities.</p>
              </div>
            </>
          )}

          {/* Simple List Views for entities */}
          {['users', 'sellers', 'products', 'orders', 'withdraw', 'transactions', 'reports', 'categories', 'coupons', 'banners'].includes(activeTab) && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm overflow-hidden">
               <div className="px-6 py-5 border-b-2 border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h3 className="font-black text-slate-900 text-lg capitalize">{activeTab} Management</h3>
               </div>
               <div className="p-6 overflow-x-auto">
                 {loading ? <p className="text-sm font-bold text-slate-500">Loading...</p> : (
                   data.length === 0 ? <p className="text-sm font-bold text-slate-500">No records found.</p> :
                   <table className="w-full text-left text-sm text-slate-600">
                     <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-xs border-b-2 border-slate-100">
                       <tr>
                         {Object.keys(data[0] || {}).slice(0, 5).map(k => <th key={k} className="px-6 py-4">{k}</th>)}
                         <th className="px-6 py-4">Actions</th>
                       </tr>
                     </thead>
                     <tbody className="divide-y-2 divide-slate-50 font-medium">
                       {data.map(item => (
                         <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                           {Object.keys(item).slice(0, 5).map(k => (
                             <td key={k} className="px-6 py-4 max-w-[150px] truncate">{typeof item[k] === 'object' ? JSON.stringify(item[k]) : String(item[k])}</td>
                           ))}
                           <td className="px-6 py-4 flex space-x-2">
                             {activeTab === 'users' && (
                               <>
                                 <button onClick={() => handleAction('updateUserRole', item.id, 'Super Admin')} className="text-blue-600 hover:underline">Make Admin</button>
                                 <button onClick={() => handleAction('updateUserRole', item.id, 'Buyer')} className="text-slate-600 hover:underline">Make Buyer</button>
                               </>
                             )}
                             {activeTab === 'sellers' && (
                               <>
                                 <button onClick={() => handleAction('updateStoreStatus', item.id, 'Approved')} className="text-emerald-600 hover:underline">Approve</button>
                                 <button onClick={() => handleAction('updateStoreStatus', item.id, 'Rejected')} className="text-red-600 hover:underline">Reject</button>
                               </>
                             )}
                             {activeTab === 'products' && (
                               <div className="flex flex-wrap gap-2">
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Approved')} className="text-emerald-600 hover:underline">Approve</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Rejected')} className="text-red-600 hover:underline">Reject</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Featured')} className="text-amber-600 hover:underline">Feature</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Hidden')} className="text-slate-600 hover:underline">Hide</button>
                               </div>
                             )}
                             {activeTab === 'orders' && (
                               <button onClick={() => handleAction('updateOrderStatus', item.id, 'Delivered')} className="text-emerald-600 hover:underline">Mark Delivered</button>
                             )}
                             {activeTab === 'withdraw' && (
                               <>
                                 <button onClick={() => handleAction('updateWithdrawRequest', item.id, 'Approved')} className="text-emerald-600 hover:underline">Approve</button>
                                 <button onClick={() => handleAction('updateWithdrawRequest', item.id, 'Rejected')} className="text-red-600 hover:underline">Reject</button>
                               </>
                             )}
                             {activeTab === 'reports' && (
                               <button onClick={() => handleAction('updateReportStatus', item.id, 'Resolved')} className="text-emerald-600 hover:underline">Resolve</button>
                             )}
                             {activeTab === 'categories' && (
                               <button onClick={() => handleAction('deleteCategory', item.id)} className="text-red-600 hover:underline">Delete</button>
                             )}
                             {activeTab === 'coupons' && (
                               <button onClick={() => handleAction('deleteCoupon', item.id)} className="text-red-600 hover:underline">Delete</button>
                             )}
                             {activeTab === 'banners' && (
                               <button onClick={() => handleAction('deleteBanner', item.id)} className="text-red-600 hover:underline">Delete</button>
                             )}
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                 )}
               </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm p-6">
              <h3 className="font-black text-slate-900 text-lg mb-6">Send Global Notification</h3>
              <form onSubmit={(e: any) => {
                e.preventDefault();
                sendNotification({ title: e.target.title.value, message: e.target.message.value, type: 'global' }).then(() => alert('Sent!'));
                e.target.reset();
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Title</label>
                  <input name="title" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                  <textarea name="message" required rows={4} className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                </div>
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Send Notification</button>
              </form>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm p-6">
              <h3 className="font-black text-slate-900 text-lg mb-6">App Settings</h3>
              <form onSubmit={(e: any) => {
                e.preventDefault();
                saveSettings({
                  siteName: e.target.siteName.value,
                  commissionRate: Number(e.target.commissionRate.value),
                  currency: e.target.currency.value
                }).then(() => alert('Saved!'));
              }} className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Site Name</label>
                  <input name="siteName" defaultValue={globalSettings.siteName} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Commission Rate (%)</label>
                  <input name="commissionRate" type="number" defaultValue={globalSettings.commissionRate} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Currency</label>
                  <input name="currency" defaultValue={globalSettings.currency} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                </div>
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Save Settings</button>
              </form>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm p-6 mt-6">
              <h3 className="font-black text-slate-900 text-lg mb-6">Add Category</h3>
              <form onSubmit={async (e: any) => {
                e.preventDefault();
                await addCategory({ name: e.target.name.value, slug: e.target.slug.value });
                e.target.reset();
                loadData();
              }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Name</label>
                    <input name="name" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Slug</label>
                    <input name="slug" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                  </div>
                </div>
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Add Category</button>
              </form>
            </div>
          )}

          {activeTab === 'coupons' && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm p-6 mt-6">
              <h3 className="font-black text-slate-900 text-lg mb-6">Add Coupon</h3>
              <form onSubmit={async (e: any) => {
                e.preventDefault();
                await addCoupon({ code: e.target.code.value, discountPercent: Number(e.target.discount.value) });
                e.target.reset();
                loadData();
              }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Code</label>
                    <input name="code" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Discount %</label>
                    <input name="discount" type="number" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                  </div>
                </div>
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Add Coupon</button>
              </form>
            </div>
          )}
          
          {activeTab === 'banners' && (
            <div className="bg-white border-2 border-slate-200 rounded-2xl shadow-sm p-6 mt-6">
              <h3 className="font-black text-slate-900 text-lg mb-6">Add Banner</h3>
              <form onSubmit={async (e: any) => {
                e.preventDefault();
                await addBanner({ title: e.target.title.value, imageUrl: e.target.imageUrl.value });
                e.target.reset();
                loadData();
              }} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Title</label>
                    <input name="title" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Image URL</label>
                    <input name="imageUrl" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600" />
                  </div>
                </div>
                <button type="submit" className="px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Add Banner</button>
              </form>
            </div>
          )}
          
        </div>
      </div>
    </div>
  );
}


function LoginView({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [mode, setMode] = useState<'login' | 'register' | 'phone' | 'forgot_password'>('login');
  const [rememberDevice, setRememberDevice] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDemoLogin = async () => {
    // For demonstration purposes, we are simulating a login for the Owner UID
    const res = await loginAsOwner(rememberDevice);
    if (res.success) {
      onLoginSuccess();
    }
  };

  const syncUserToFirestore = syncUserProfile;

  
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) return setError('Please enter your email address');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, email);
      setError('Password reset email sent! Check your inbox.');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Fallback to demo login if email matches demo
    if (email === 'owner@worldmarket.com' || email === '') {
      return handleDemoLogin();
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      if (!userCredential.user.emailVerified && email !== 'owner@worldmarket.com') {
         setError('Please verify your email address. Check your inbox.');
         await auth.signOut();
         return;
      }
      await syncUserToFirestore(userCredential.user);

      onLoginSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const name = `${firstName} ${lastName}`.trim();
      
      await updateProfile(userCredential.user, { displayName: name });
      await syncUserToFirestore(userCredential.user, { name });
      await sendEmailVerification(userCredential.user);
      setError('Registration successful! Please check your email to verify your account before continuing.');
      // Keep them on the register screen or a verification screen

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      await syncUserToFirestore(userCredential.user);
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!phone) return setError('Please enter phone number');
    
    try {
      setLoading(true);
      if (!(window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible'
        });
      }
      const confirmationResult = await signInWithPhoneNumber(auth, phone, (window as any).recaptchaVerifier);
      (window as any).confirmationResult = confirmationResult;
      setShowOtp(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await (window as any).confirmationResult.confirm(otp);
      await syncUserToFirestore(result.user);
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-20">
      <div id="recaptcha-container"></div>
      <div className="bg-white p-10 border-2 border-slate-100 rounded-3xl shadow-2xl text-center">
        <h2 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">
          {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Account' : 'Phone Verification'}
        </h2>
        <p className="text-slate-500 font-medium mb-4">
          {mode === 'forgot_password' ? 'Enter your email to receive a password reset link.' : mode === 'phone' ? 'We will send you a one-time password to verify your phone number.' : 'Join WorldMarket to buy or start selling.'}
        </p>
        
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 text-sm rounded-xl text-left">{error}</div>}

        {mode === 'login' && (
          <div className="space-y-5">
            <button onClick={handleGoogleLogin} disabled={loading} className="w-full flex items-center justify-center space-x-3 bg-white border-2 border-slate-200 text-slate-700 py-3.5 rounded-xl hover:bg-slate-50 font-bold transition-colors disabled:opacity-50">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <span>Continue with Google</span>
            </button>
            <button onClick={() => setMode('phone')} className="w-full flex items-center justify-center space-x-3 bg-white border-2 border-slate-200 text-slate-700 py-3.5 rounded-xl hover:bg-slate-50 font-bold transition-colors">
              <Smartphone className="w-5 h-5 text-slate-600" />
              <span>Continue with Phone</span>
            </button>
            
            <div className="relative flex py-6 items-center">
              <div className="flex-grow border-t-2 border-slate-100"></div>
              <span className="flex-shrink-0 mx-4 text-slate-400 text-sm font-bold uppercase tracking-wider">Or continue with email</span>
              <div className="flex-grow border-t-2 border-slate-100"></div>
            </div>
            <form className="space-y-4" onSubmit={handleEmailLogin}>
              <div>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address (Demo: owner@worldmarket.com)" className="w-full p-4 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium transition-colors" />
              </div>
              <div>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" className="w-full p-4 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium transition-colors" />
              
            <div className="text-right">
                <button type="button" onClick={() => {setMode('forgot_password'); setError('');}} className="text-sm font-bold text-blue-600 hover:underline">Forgot password?</button>
            </div>
              </div>
              <div className="flex items-center text-left">
                <input 
                  type="checkbox" 
                  id="remember-device" 
                  checked={rememberDevice}
                  onChange={(e) => setRememberDevice(e.target.checked)}
                  className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500" 
                />
                <label htmlFor="remember-device" className="ml-2 text-sm font-medium text-slate-600">
                  Remember this trusted device
                </label>
              </div>
              <button disabled={loading} className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 mt-2 text-lg disabled:opacity-50">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
            
            <p className="text-sm font-medium text-slate-500 pt-6">
              Don&apos;t have an account? <button onClick={() => {setMode('register'); setError(''); setEmail(''); setPassword('');}} className="text-blue-600 font-bold hover:underline">Register now</button>
            </p>
          </div>
        )}

        {mode === 'register' && (
          <div className="space-y-5 text-left">
            <form className="space-y-4" onSubmit={handleRegister}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">First Name</label>
                  <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Last Name</label>
                  <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
              </div>
              <button disabled={loading} className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 mt-6 text-lg disabled:opacity-50">
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
            <p className="text-sm font-medium text-slate-500 pt-4 text-center">
              Already have an account? <button onClick={() => {setMode('login'); setError(''); setEmail(''); setPassword('');}} className="text-blue-600 font-bold hover:underline">Sign in</button>
            </p>
          </div>
        )}

        
        {mode === 'forgot_password' && (
          <div className="space-y-5">
            <form className="space-y-4" onSubmit={handleResetPassword}>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 text-left">Email Address</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
              </div>
              <button disabled={loading} className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 text-lg disabled:opacity-50">
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
            <button onClick={() => {setMode('login'); setError('');}} className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors mt-4">
              Back to Login
            </button>
          </div>
        )}

        {mode === 'phone' && (
          <div className="space-y-5">
            {!showOtp ? (
              <form className="space-y-4" onSubmit={handleSendOtp}>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 text-left">Phone Number</label>
                  <div className="flex space-x-2">
                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 234 567 8900" required className="flex-1 p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium" />
                  </div>
                </div>
                <button disabled={loading} className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 text-lg disabled:opacity-50">
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleVerifyOtp}>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 text-left">Enter OTP</label>
                  <input type="text" value={otp} onChange={e => setOtp(e.target.value)} placeholder="123456" required className="w-full p-3 border-2 border-slate-200 rounded-xl focus:outline-none focus:border-blue-600 font-medium text-center tracking-widest text-lg" />
                </div>
                <button disabled={loading} className="w-full bg-blue-600 text-white font-black py-4 rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200 text-lg disabled:opacity-50">
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </form>
            )}
            <button onClick={() => {setMode('login'); setError(''); setShowOtp(false);}} className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors mt-4">
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function MessagesView() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-black text-slate-900 mb-6">Messages</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
        No messages yet.
      </div>
    </div>
  );
}

function SettingsView() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-black text-slate-900 mb-6">Settings</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
        Settings panel.
      </div>
    </div>
  );
}

function HelpCenterView() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-black text-slate-900 mb-6">Help Center</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center text-slate-500">
        How can we help you today?
      </div>
    </div>
  );
}
