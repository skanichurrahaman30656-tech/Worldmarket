import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getStoreById, mockStores } from '../../../lib/data';
import { MapPin, Clock, Globe, Star, Users, Package, TrendingUp, Mail, Share2, Flag, Bookmark, MessageCircle, BadgeCheck, Phone, CheckCircle2, ShoppingBag, Shield } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const store = getStoreById(id);
  
  if (!store) {
    return { title: 'Store Not Found' };
  }

  return {
    title: `${store.name} - WorldMarket`,
    description: store.description,
    openGraph: {
      title: `${store.name} on WorldMarket`,
      description: store.description,
      images: [store.banner],
      url: `https://worldmarket.com/store/${store.id}`,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: store.name,
      description: store.description,
      images: [store.banner],
    },
    alternates: {
      canonical: `https://worldmarket.com/store/${store.id}`
    }
  };
}

export async function generateStaticParams() {
  return mockStores.map((store) => ({
    id: store.id,
  }));
}

export default async function StorePage({ params }: Props) {
  const { id } = await params;
  const store = getStoreById(id);

  if (!store) {
    notFound();
  }

  // Generate JSON-LD
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: store.name,
    image: store.logo,
    description: store.description,
    url: `https://worldmarket.com/store/${store.id}`,
    telephone: store.whatsapp,
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.address,
      addressLocality: store.city,
      addressCountry: store.country,
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: store.rating,
      reviewCount: Math.floor(store.totalSales / 10),
    }
  };

  const themeColors = {
    blue: 'bg-blue-600',
    green: 'bg-emerald-600',
    purple: 'bg-purple-600',
    slate: 'bg-slate-800'
  };
  
  const themeColorClass = themeColors[store.themeColor as keyof typeof themeColors] || 'bg-slate-800';

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Top Nav */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm h-16 flex items-center px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full justify-between">
        <Link href="/" className="text-xl font-black text-blue-600 tracking-tight">WorldMarket</Link>
        <Link href="/stores" className="text-sm font-semibold text-slate-600 hover:text-blue-600">Store Directory</Link>
      </div>

      {/* Banner */}
      <div className={`w-full h-64 md:h-80 relative ${store.bannerStyle === 'minimal' ? 'bg-slate-200' : ''}`}>
        {store.bannerStyle !== 'minimal' && (
          <Image src={store.banner} alt={store.name} fill className="object-cover" referrerPolicy="no-referrer" priority />
        )}
        <div className="absolute inset-0 bg-black/30"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 flex flex-col md:flex-row gap-6 md:gap-8 items-start">
          <div className="w-32 h-32 rounded-2xl border-4 border-white shadow-lg overflow-hidden bg-white shrink-0 relative">
            <Image src={store.logo} alt={store.name} fill className="object-cover" referrerPolicy="no-referrer" />
          </div>
          
          <div className="flex-1 w-full">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-black text-slate-900 flex items-center">
                  {store.name}
                  {store.verified && <BadgeCheck className="w-6 h-6 text-blue-500 ml-2"  />}
                </h1>
                <p className="text-slate-600 mt-2 max-w-2xl text-lg">{store.description}</p>
                
                <div className="flex flex-wrap items-center gap-4 mt-4 text-sm font-medium text-slate-600">
                  <div className="flex items-center text-amber-500 bg-amber-50 px-2 py-1 rounded-md">
                    <Star className="w-4 h-4 fill-current mr-1" />
                    <span className="text-amber-700 font-bold">{store.rating}</span>
                  </div>
                  <div className="flex items-center"><Users className="w-4 h-4 mr-1.5" /> {(store.followers / 1000).toFixed(1)}k Followers</div>
                  <div className="flex items-center"><ShoppingBag className="w-4 h-4 mr-1.5" /> {store.totalSales.toLocaleString()} Sales</div>
                  <div className="flex items-center"><MapPin className="w-4 h-4 mr-1.5" /> {store.city}, {store.country}</div>
                  <div className="flex items-center"><Package className="w-4 h-4 mr-1.5" /> {store.category}</div>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 shrink-0">
                <button className={`${themeColorClass} text-white px-6 py-2.5 rounded-full font-bold hover:opacity-90 transition-opacity flex items-center`}>
                  Follow Store
                </button>
                {store.whatsapp && (
                  <a href={`https://wa.me/${store.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="bg-green-500 text-white px-4 py-2.5 rounded-full font-bold hover:bg-green-600 transition-colors flex items-center">
                    <MessageCircle className="w-5 h-5" />
                  </a>
                )}
                <button className="bg-slate-100 text-slate-700 p-2.5 rounded-full hover:bg-slate-200 transition-colors" title="Share Store">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="bg-slate-100 text-slate-700 p-2.5 rounded-full hover:bg-slate-200 transition-colors" title="Save Store">
                  <Bookmark className="w-5 h-5" />
                </button>
                <button className="bg-slate-100 text-slate-700 p-2.5 rounded-full hover:bg-red-50 hover:text-red-600 transition-colors" title="Report Store">
                  <Flag className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center text-lg"><CheckCircle2 className="w-5 h-5 text-green-500 mr-2" /> About Us</h3>
              <div className="space-y-4 text-sm text-slate-600">
                <div className="flex items-start">
                  <Clock className="w-4 h-4 mr-3 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Business Hours</span>
                    {store.businessHours}
                  </div>
                </div>
                <div className="flex items-start">
                  <MapPin className="w-4 h-4 mr-3 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Address</span>
                    {store.address}
                  </div>
                </div>
                <div className="flex items-start">
                  <Mail className="w-4 h-4 mr-3 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-semibold text-slate-900 block">Contact</span>
                    {store.contactEmail}
                  </div>
                </div>
                {store.website && (
                  <div className="flex items-start">
                    <Globe className="w-4 h-4 mr-3 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-semibold text-slate-900 block">Website</span>
                      <a href={store.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Visit Website</a>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            {store.verified && (
              <div className="bg-blue-50 rounded-2xl border border-blue-100 p-6">
                <div className="flex items-center mb-3">
                  <Shield className="w-6 h-6 text-blue-600 mr-2" />
                  <h3 className="font-bold text-blue-900 text-lg">Verified Business</h3>
                </div>
                <p className="text-sm text-blue-800">This store has completed our rigorous business and identity verification process.</p>
              </div>
            )}
          </div>
          
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Featured Products</h2>
              <span className="text-sm font-medium text-slate-500">{store.totalProducts} total products</span>
            </div>
            
            <div className={`grid grid-cols-1 sm:grid-cols-2 ${store.layout === 'list' ? '' : 'md:grid-cols-3'} gap-6`}>
              {/* Product Mockups */}
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className={`bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow group ${store.layout === 'list' ? 'flex items-center' : ''}`}>
                  <div className={`relative ${store.layout === 'list' ? 'w-32 h-32 shrink-0' : 'aspect-square w-full'} bg-slate-100`}>
                    <Image src={`https://picsum.photos/seed/${store.id}prod${i}/400/400`} alt="Product" fill className="object-cover group-hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
                  </div>
                  <div className="p-4 flex-1">
                    <div className="text-xs font-bold text-slate-400 mb-1 uppercase">{store.category}</div>
                    <h3 className="font-bold text-slate-900 text-sm mb-2 line-clamp-2">Premium Quality Item #{i}</h3>
                    <div className="flex items-center justify-between">
                      <span className="font-black text-slate-900">${((i * 15.5) % 100 + 20).toFixed(2)}</span>
                      <div className="flex items-center text-xs text-amber-500 font-bold"><Star className="w-3 h-3 fill-current mr-0.5" /> 4.{(i % 9) + 1}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
