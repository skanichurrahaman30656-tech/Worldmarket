const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

// Add to the views
const buyerDashboardCode = `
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
            <button onClick={() => setActiveTab('wishlist')} className={\`px-6 py-3.5 flex items-center text-sm transition-colors \${activeTab === 'wishlist' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}\`}>
              <Heart className={\`w-5 h-5 mr-4 \${activeTab === 'wishlist' ? '' : 'text-slate-400'}\`} /> Wishlist & Saved
            </button>
            <button onClick={() => setActiveTab('orders')} className={\`px-6 py-3.5 flex items-center text-sm transition-colors \${activeTab === 'orders' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}\`}>
              <Package className={\`w-5 h-5 mr-4 \${activeTab === 'orders' ? '' : 'text-slate-400'}\`} /> Purchase History
            </button>
            <button onClick={() => setActiveTab('wallet')} className={\`px-6 py-3.5 flex items-center text-sm transition-colors \${activeTab === 'wallet' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}\`}>
              <DollarSign className={\`w-5 h-5 mr-4 \${activeTab === 'wallet' ? '' : 'text-slate-400'}\`} /> My Wallet
            </button>
            <button onClick={() => setActiveTab('favorites')} className={\`px-6 py-3.5 flex items-center text-sm transition-colors \${activeTab === 'favorites' ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}\`}>
              <Star className={\`w-5 h-5 mr-4 \${activeTab === 'favorites' ? '' : 'text-slate-400'}\`} /> Favorite Stores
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
              You haven't followed any stores yet. 
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
`;

content = content.replace(
  /function ProductView/,
  buyerDashboardCode + '\n\nfunction ProductView'
);

// Add to switch cases
content = content.replace(
  /case 'settings':\n\s*return <SettingsView \/>;/,
  `case 'settings':\n          return <SettingsView />;\n        case 'buyer-dashboard':\n          return <BuyerDashboard onBack={() => navigateTo('home')} />;`
);

// Add to menu / wishlist button
content = content.replace(
  /<button className="text-left font-semibold text-slate-700 py-2 border-b border-slate-100">Wishlist<\/button>/,
  `<button onClick={() => navigateTo('buyer-dashboard')} className="text-left font-semibold text-slate-700 py-2 border-b border-slate-100">Wishlist & Account</button>`
);

content = content.replace(
  /<button className="p-2 text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 rounded-full transition-colors relative">\s*<Heart className="h-5 w-5" \/>\s*<span className="absolute top-0 right-0 block h-2\.5 w-2\.5 rounded-full bg-red-500 ring-2 ring-white"><\/span>\s*<\/button>/,
  `<button onClick={() => navigateTo('buyer-dashboard')} className="p-2 text-slate-600 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 rounded-full transition-colors relative">\n                <Heart className="h-5 w-5" />\n                <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>\n              </button>`
);

fs.writeFileSync('app/page.tsx', content);
