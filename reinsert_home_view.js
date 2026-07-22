const fs = require('fs');
let content = fs.readFileSync('app/page.tsx', 'utf8');

// The file currently has `: { onProductClick: (id: number) => void }) {` at line 450.
// Let's remove from that line to its matching closing brace and insert the proper HomeView.

const lines = content.split('\n');
let startLine = -1;
let endLine = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes(': { onProductClick: (id: number) => void }) {')) {
    startLine = i;
    break;
  }
}

if (startLine !== -1) {
  let depth = 1; 
  for (let i = startLine + 1; i < lines.length; i++) {
    if (lines[i].includes('{')) {
      const openCount = (lines[i].match(/\{/g) || []).length;
      depth += openCount;
    }
    if (lines[i].includes('}')) {
      const closeCount = (lines[i].match(/\}/g) || []).length;
      depth -= closeCount;
    }
    if (depth === 0) {
      endLine = i;
      break;
    }
  }
}

const newHomeView = `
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
                    <span>Suggestions for "{searchQuery}"</span>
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
            className={\`whitespace-nowrap px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-sm \${selectedCategory === category ? 'bg-slate-900 text-white scale-105' : 'bg-white border-2 border-slate-100 text-slate-600 hover:border-slate-300'}\`}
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
                      {product.discountPercent > 0 && <div className="text-xs text-slate-400 font-bold line-through mb-0.5">\${product.originalPrice}</div>}
                      <div className="text-xl font-black text-slate-900">\${product.price}</div>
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
                <div className="text-xl font-black text-slate-900">\${product.price.toFixed(2)}</div>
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
`;

if (startLine !== -1 && endLine !== -1) {
  lines.splice(startLine, endLine - startLine + 1, newHomeView);
  fs.writeFileSync('app/page.tsx', lines.join('\n'));
  console.log('Successfully inserted new HomeView');
} else {
  console.log('Failed to find corrupted HomeView block');
}
