const fs = require('fs');

const adminDashboardCode = `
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
      loadData();
    }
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

  const NavItem = ({ id, icon: Icon, label }: { id: string, icon: any, label: string }) => (
    <button onClick={() => setActiveTab(id)} className={\`px-6 py-4 flex items-center text-sm font-black text-left \${activeTab === id ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-600' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900 border-l-4 border-transparent transition-colors'}\`}>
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
              <NavItem id="overview" icon={Activity} label="Overview" />
              <NavItem id="users" icon={Users} label="User Management" />
              <NavItem id="sellers" icon={Store} label="Seller Management" />
              <NavItem id="products" icon={Package} label="Product Approval" />
              <NavItem id="orders" icon={ShoppingCart} label="Order Management" />
              <NavItem id="commission" icon={PieChart} label="Commission" />
              <NavItem id="withdraw" icon={Banknote} label="Withdraw Requests" />
              <NavItem id="transactions" icon={CreditCard} label="Transactions" />
              <NavItem id="reports" icon={AlertTriangle} label="Reports" />
              <NavItem id="notifications" icon={BellRing} label="Notifications" />
              <NavItem id="categories" icon={List} label="Categories" />
              <NavItem id="coupons" icon={Ticket} label="Coupons" />
              <NavItem id="banners" icon={ImageIcon} label="Banners" />
              <NavItem id="settings" icon={Settings} label="App Settings" />
            </nav>
          </div>
        </div>

        <div className="flex-1 space-y-8">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((m, i) => (
                  <div key={i} className={\`bg-white border-2 \${m.border} rounded-2xl p-6 shadow-sm flex items-center space-x-5\`}>
                    <div className={\`p-4 rounded-xl \${m.bg} \${m.color}\`}>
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
                               <>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Approved')} className="text-emerald-600 hover:underline">Approve</button>
                                 <button onClick={() => handleAction('updateProductStatus', item.id, 'Rejected')} className="text-red-600 hover:underline">Reject</button>
                               </>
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
`;

const content = fs.readFileSync('app/page.tsx', 'utf8');

const startIdx = content.indexOf('function AdminDashboard() {');
let endIdx = -1;
if (startIdx !== -1) {
  let depth = 0;
  let i = startIdx;
  while (i < content.length) {
    if (content[i] === '{') depth++;
    else if (content[i] === '}') {
      depth--;
      if (depth === 0) {
        endIdx = i;
        break;
      }
    }
    i++;
  }
}

if (startIdx !== -1 && endIdx !== -1) {
  const newContent = content.substring(0, startIdx) + adminDashboardCode + content.substring(endIdx + 1);
  fs.writeFileSync('app/page.tsx', newContent);
  console.log('Successfully patched AdminDashboard');
} else {
  console.log('Failed to find AdminDashboard boundaries');
}
