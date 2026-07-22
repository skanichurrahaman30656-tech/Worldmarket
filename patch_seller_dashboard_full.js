const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

const newSellerDashboard = `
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

  const NavItem = ({ id, icon: Icon, label }: { id: string, icon: any, label: string }) => (
    <button onClick={() => setActiveTab(id as any)} className={\`px-6 py-3.5 flex items-center text-sm transition-colors \${activeTab === id ? 'font-black text-blue-600 bg-blue-50 border-r-4 border-blue-600' : 'font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900'}\`}>
      <Icon className={\`w-5 h-5 mr-4 \${activeTab === id ? '' : 'text-slate-400'}\`} /> {label}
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
              <img src="https://picsum.photos/seed/seller1/100/100" className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-slate-800 shadow-xl" alt="Seller" />
              <h3 className="font-black text-white text-xl">TechElectro</h3>
              <p className="text-xs font-bold text-blue-400 flex items-center justify-center mt-2 uppercase tracking-wider"><Shield className="w-3.5 h-3.5 mr-1.5"/> Verified Seller</p>
             </div>
          </div>
          <nav className="flex flex-col py-4">
            <NavItem id="dashboard" icon={Package} label="Dashboard" />
            <NavItem id="add-product" icon={Upload} label="Add Product" />
            <NavItem id="customization" icon={Star} label="Store Customization" />
            <NavItem id="verification" icon={BadgeCheck} label="Verification" />
            <a href="/store/techelectro" className="px-6 py-3.5 flex items-center text-sm font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors"><Globe className="w-5 h-5 mr-4 text-slate-400" /> View Public Store</a>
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
                    <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setImageFiles(imageFiles.filter((_, idx) => idx !== i))} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full"><X className="w-3 h-3"/></button>
                  </div>
                ))}
              </div>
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
                      <span className="text-red-500 text-lg">-\${commission.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center pt-4 border-t-2 border-slate-50">
                      <span className="font-black text-slate-900 uppercase tracking-wider text-sm">Seller Earnings</span>
                      <span className="text-3xl font-black text-emerald-600">\${earnings.toFixed(2)}</span>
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
`;

const startIdx = content.indexOf('function SellerDashboard() {');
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
  const newContent = content.substring(0, startIdx) + newSellerDashboard + content.substring(endIdx + 1);
  fs.writeFileSync('app/page.tsx', newContent);
  console.log('Successfully patched SellerDashboard');
} else {
  console.log('Failed to find SellerDashboard boundaries');
}
