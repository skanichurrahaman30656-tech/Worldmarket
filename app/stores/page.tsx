import React from 'react';
import { Metadata } from 'next';
import { mockStores } from '../../lib/data';
import Link from 'next/link';
import Image from 'next/image';
import { Search, MapPin, Star, BadgeCheck, Filter, Users, Package } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Stores Directory - WorldMarket',
  description: 'Find the best stores and sellers on WorldMarket. Shop by category, location, and rating.',
  alternates: {
    canonical: 'https://worldmarket.com/stores'
  }
};

export default function StoresDirectory() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      {/* Top Nav */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm h-16 flex items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full justify-between">
        <Link href="/" className="text-xl font-black text-blue-600 tracking-tight">WorldMarket</Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="text-4xl font-black text-slate-900 mb-4">Discover Amazing Stores</h1>
          <p className="text-lg text-slate-600">Shop directly from independent sellers, brands, and artisans around the world.</p>
          
          <div className="mt-8 flex items-center bg-white rounded-full shadow-md border border-slate-200 p-2 pl-6 focus-within:ring-2 focus-within:ring-blue-500 transition-all">
            <Search className="w-5 h-5 text-slate-400 mr-3" />
            <input type="text" placeholder="Search stores by name, category, or location..." className="flex-1 outline-none text-slate-700 bg-transparent" />
            <button className="bg-blue-600 text-white px-6 py-2 rounded-full font-bold hover:bg-blue-700 transition-colors">Search</button>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-8">
          {/* Filters */}
          <div className="w-full md:w-64 shrink-0 space-y-6">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center"><Filter className="w-4 h-4 mr-2" /> Filters</h3>
              
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Category</h4>
                  <div className="space-y-2">
                    {['Electronics', 'Fashion', 'Home & Garden', 'Art', 'Food'].map(cat => (
                      <label key={cat} className="flex items-center text-sm text-slate-700 cursor-pointer">
                        <input type="checkbox" className="mr-2 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                        {cat}
                      </label>
                    ))}
                  </div>
                </div>
                
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Location</h4>
                  <div className="space-y-2">
                    {['USA', 'UK', 'Canada', 'Australia', 'Global'].map(loc => (
                      <label key={loc} className="flex items-center text-sm text-slate-700 cursor-pointer">
                        <input type="radio" name="location" className="mr-2 border-slate-300 text-blue-600 focus:ring-blue-500" />
                        {loc}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <label className="flex items-center text-sm font-semibold text-slate-900 cursor-pointer">
                    <input type="checkbox" className="mr-2 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                    Verified Sellers Only <BadgeCheck className="w-4 h-4 text-blue-500 ml-1" />
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          {/* Results */}
          <div className="flex-1">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {mockStores.map(store => (
                <Link href={`/store/${store.id}`} key={store.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all group flex flex-col">
                  <div className="h-32 relative bg-slate-100 shrink-0">
                    <Image src={store.banner} alt={store.name} fill className="object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors"></div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col relative pt-10">
                    <div className="absolute -top-10 left-5 w-16 h-16 rounded-xl border-2 border-white shadow-md overflow-hidden bg-white">
                      <Image src={store.logo} alt={store.name} fill className="object-cover" referrerPolicy="no-referrer" />
                    </div>
                    
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-xl text-slate-900 flex items-center group-hover:text-blue-600 transition-colors">
                        {store.name}
                        {store.verified && <BadgeCheck className="w-5 h-5 text-blue-500 ml-1.5"  />}
                      </h3>
                      <div className="flex items-center text-sm font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded">
                        <Star className="w-3.5 h-3.5 fill-current mr-1" />
                        {store.rating}
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-500 mb-4 line-clamp-2">{store.description}</p>
                    
                    <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
                      <div className="flex items-center"><MapPin className="w-3.5 h-3.5 mr-1" /> {store.country}</div>
                      <div className="flex items-center"><Package className="w-3.5 h-3.5 mr-1" /> {store.category}</div>
                      <div className="flex items-center"><Users className="w-3.5 h-3.5 mr-1" /> {(store.followers / 1000).toFixed(1)}k</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
