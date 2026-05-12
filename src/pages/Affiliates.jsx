import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { io } from 'socket.io-client';
import { 
  Users, DollarSign, MousePointer2, CreditCard, Search, Copy, 
  ExternalLink, Plus, Loader2, X, Mail, Zap, Globe, Video, 
  ChevronRight, AtSign, Percent, Hash, Share2, Package, Check, 
  Award, TrendingUp, Activity, ArrowUpRight, Clock, QrCode, 
  ArrowRight, Send, Share, MessageCircle, BarChart2, ChevronLeft,
  Smartphone, Filter, MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import useAuthStore from '../store/useAuthStore';

const Affiliates = () => {
  const [affiliates, setAffiliates] = useState([]);
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({
    totalAffiliates: 0,
    totalRevenue: 0,
    totalClicks: 0,
    totalSubscriptions: 0,
  });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Drawer state
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedInfluencer, setSelectedInfluencer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // New Partner Form state
  const [productSearch, setProductSearch] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [formData, setFormData] = useState({
    influencerName: '',
    email: '',
    platform: 'Instagram',
    username: '',
    affiliateCode: '',
    assignedProducts: [] 
  });

  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();

    const socket = io('http://localhost:5000');
    
    socket.on('new-subscription', (data) => {
      // Refresh data on new events to keep multi-tenant isolation simple for now
      fetchData();
    });

    socket.on('new-click', (data) => {
      fetchData();
    });

    return () => socket.disconnect();
  }, [user?.activeWorkspace]); // Re-fetch when workspace changes

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [affiliatesRes, statsRes, productsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/affiliates', config),
        axios.get('http://localhost:5000/api/affiliates/stats', config),
        axios.get('http://localhost:5000/api/products', config)
      ]);
      
      setAffiliates(affiliatesRes.data);
      setStats(statsRes.data);
      setProducts(productsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const openDetail = async (id) => {
    setDetailLoading(true);
    setIsDetailOpen(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get(`http://localhost:5000/api/affiliates/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedInfluencer(data);
    } catch (error) {
      console.error('Failed to fetch details', error);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCreateAffiliate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.post('http://localhost:5000/api/affiliates', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAffiliates([data, ...affiliates]);
      setShowModal(false);
      setFormData({ 
        influencerName: '', email: '', platform: 'Instagram', 
        username: '', affiliateCode: '', assignedProducts: [] 
      });
      fetchData(); 
    } catch (error) {
      console.error('Failed to create affiliate', error);
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAffiliates = useMemo(() => {
    return affiliates.filter(a => 
      (a.influencerName || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
      (a.affiliateCode || '').toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [affiliates, searchQuery]);

  const filteredProductOptions = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(productSearch.toLowerCase()) &&
      !formData.assignedProducts.find(ap => ap.productId === p._id)
    );
  }, [products, productSearch, formData.assignedProducts]);

  const toggleProduct = (product) => {
    setFormData(prev => ({
      ...prev,
      assignedProducts: [...prev.assignedProducts, { productId: product._id, commission: product.commissionRate || 10, name: product.name }]
    }));
    setProductSearch('');
    setIsDropdownOpen(false);
  };

  const removeProduct = (productId) => {
    setFormData(prev => ({
      ...prev,
      assignedProducts: prev.assignedProducts.filter(p => p.productId !== productId)
    }));
  };

  const StatCard = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col gap-4 group hover:shadow-xl hover:shadow-slate-200/50 transition-all">
      <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{title}</p>
        <h3 className="text-2xl font-black text-slate-900 mt-1 tracking-tight">
          {title.includes('Revenue') ? `₹${(value || 0).toLocaleString()}` : (value || 0).toLocaleString()}
        </h3>
      </div>
    </div>
  );

  const PartnerDetailModal = () => {
    const [copiedId, setCopiedId] = useState(null);

    if (!selectedInfluencer && !detailLoading) return null;

    const handleCopy = (link, id) => {
      navigator.clipboard.writeText(link);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    };

    return createPortal(
      <AnimatePresence>
        {isDetailOpen && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-10">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailOpen(false)}
              className="fixed inset-0 bg-slate-900/10 backdrop-blur-xl"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl h-[85vh] bg-white rounded-[40px] shadow-2xl flex flex-col overflow-hidden border border-white/20"
            >
              {detailLoading ? (
                <div className="h-full flex flex-col items-center justify-center gap-4">
                  <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aggregating Partner ROI...</p>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white/50 backdrop-blur-md sticky top-0 z-10">
                    <div className="flex items-center gap-6">
                      <div className="w-16 h-16 rounded-3xl bg-indigo-600 flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-indigo-100">
                        {selectedInfluencer.influencerName?.charAt(0)}
                      </div>
                      <div>
                        <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedInfluencer.influencerName}</h2>
                        <div className="flex items-center gap-3 mt-1">
                           <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">{selectedInfluencer.platform}</span>
                           <span className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                           <span className="text-xs font-bold text-slate-400">@{selectedInfluencer.username}</span>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => setIsDetailOpen(false)}
                      className="p-3 hover:bg-slate-50 rounded-2xl transition-all text-slate-400"
                    >
                      <X size={24} />
                    </button>
                  </div>

                  {/* Body */}
                  <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                      {[
                        { label: 'Total Revenue', value: `₹${(selectedInfluencer.totalRevenue || 0).toLocaleString()}`, color: 'bg-emerald-50 text-emerald-600' },
                        { label: 'Network Clicks', value: selectedInfluencer.totalClicks || 0, color: 'bg-indigo-50 text-indigo-600' },
                        { label: 'Attributed Sales', value: selectedInfluencer.totalSubscriptions || 0, color: 'bg-blue-50 text-blue-600' },
                        { label: 'Conv. Efficiency', value: `${((selectedInfluencer.totalSubscriptions / (selectedInfluencer.totalClicks || 1)) * 100).toFixed(1)}%`, color: 'bg-rose-50 text-rose-600' }
                      ].map((m, i) => (
                        <div key={i} className={`p-6 rounded-3xl ${m.color} border border-white/50 flex flex-col gap-1 shadow-sm`}>
                          <p className="text-[9px] font-black uppercase tracking-widest opacity-70">{m.label}</p>
                          <p className="text-xl font-black">{m.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Products & Links */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Tracking Portfolio</h3>
                        <button className="text-[10px] font-black text-indigo-600 hover:underline tracking-widest uppercase">Add New SKU</button>
                      </div>
                      <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Product SKU</th>
                              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest">Tracking Logic</th>
                              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">Clicks</th>
                              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-center">ROI</th>
                              <th className="px-8 py-5 text-[9px] font-black text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {(selectedInfluencer.products || []).map((p) => (
                              <tr key={p.productId} className="group hover:bg-slate-50/50 transition-colors">
                                <td className="px-8 py-5">
                                  <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-[10px]">
                                      {p.productName?.charAt(0)}
                                    </div>
                                    <span className="text-sm font-bold text-slate-900">{p.productName}</span>
                                  </div>
                                </td>
                                <td className="px-8 py-5">
                                  <div 
                                    onClick={() => handleCopy(`http://localhost:5000/api/track/${selectedInfluencer.affiliateCode}/${p.slug || p.productName?.toLowerCase().replace(/\s+/g, '-').slice(0, 15)}`, p.productId)}
                                    className={`px-4 py-2 rounded-xl border font-mono text-[10px] cursor-pointer transition-all flex items-center justify-between ${
                                      copiedId === p.productId ? 'bg-emerald-50 border-emerald-200 text-emerald-600' : 'bg-slate-50 border-slate-100 text-slate-500 hover:border-indigo-200 hover:bg-white'
                                    }`}
                                  >
                                    <span className="truncate max-w-[150px]">track.app/{selectedInfluencer.affiliateCode}/{p.slug || p.productName?.toLowerCase().replace(/\s+/g, '-').slice(0, 10)}</span>
                                    {copiedId === p.productId ? <Check size={12} /> : <Copy size={12} className="opacity-0 group-hover:opacity-100" />}
                                  </div>
                                </td>
                                <td className="px-8 py-5 text-center text-xs font-bold text-slate-600">{p.clicks}</td>
                                <td className="px-8 py-5 text-center">
                                  <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                                    {((p.subscriptions / (p.clicks || 1)) * 100).toFixed(1)}%
                                  </span>
                                </td>
                                <td className="px-8 py-5 text-right text-sm font-black text-slate-900">₹{p.revenue.toLocaleString()}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* Timeline Activity */}
                    <div className="space-y-6 pb-10">
                      <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Real-time Performance Timeline</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {(selectedInfluencer.activityLogs || []).slice(0, 9).map((log, idx) => (
                          <div key={idx} className="p-4 bg-white border border-slate-100 rounded-[24px] shadow-sm flex items-center gap-4 hover:border-indigo-200 transition-colors">
                             <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${log.type === 'conversion' ? 'bg-emerald-50 text-emerald-500' : 'bg-indigo-50 text-indigo-500'}`}>
                                {log.type === 'conversion' ? <CreditCard size={18} /> : <MousePointer2 size={18} />}
                             </div>
                             <div>
                               <p className="text-xs font-bold text-slate-900 truncate max-w-[150px]">{log.event}</p>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mt-0.5">{new Date(log.timestamp).toLocaleTimeString()}</p>
                             </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Footer Actions */}
                  <div className="p-8 border-t border-slate-100 flex items-center justify-between bg-white sticky bottom-0 z-10">
                    <button className="px-8 py-3.5 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 transition-all active:scale-95 flex items-center gap-2">
                       <Mail size={16} /> Contact Partner
                    </button>
                    <div className="flex items-center gap-3">
                      <button className="px-6 py-3.5 bg-slate-50 text-slate-600 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-100 transition-all">Download Audit</button>
                      <button className="px-8 py-3.5 bg-indigo-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-95">Send New Link</button>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
    );
  };

  if (loading) return (
    <div className="p-10 flex flex-col items-center justify-center h-[80vh] gap-4">
      <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
      <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Syncing Multi-Tenant Network...</p>
    </div>
  );

  return (
    <div className="w-full space-y-10 pb-20 animate-in fade-in duration-700">
      <PartnerDetailModal />

      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Influencer Network</h1>
          <p className="text-slate-400 text-lg font-medium mt-2">Manage partners and real-time ROI across your workspace.</p>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="Search partners..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-6 py-4 bg-white border border-slate-200 rounded-[20px] focus:outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all w-80 font-bold"
              />
           </div>
           <button 
             onClick={() => setShowModal(true)}
             className="px-8 py-4 bg-indigo-600 text-white rounded-[20px] font-black text-sm uppercase tracking-widest shadow-2xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95 flex items-center gap-3"
           >
             <Plus size={20} /> Add Partner
           </button>
        </div>
      </div>

      {/* KPI Overviews */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Partners" value={stats.totalAffiliates} icon={Users} color="bg-indigo-600" />
        <StatCard title="Network Clicks" value={stats.totalClicks} icon={MousePointer2} color="bg-sky-600" />
        <StatCard title="Conversions" value={stats.totalSubscriptions} icon={Award} color="bg-rose-600" />
        <StatCard title="Total Revenue" value={stats.totalRevenue} icon={DollarSign} color="bg-emerald-600" />
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Influencer</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Network</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Clicks</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Conversions</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">ROI</th>
                <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredAffiliates.length > 0 ? filteredAffiliates.map((a) => (
                <tr 
                  key={a._id} 
                  onClick={() => openDetail(a._id)}
                  className="group hover:bg-slate-50/80 transition-all cursor-pointer"
                >
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-5">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-sm group-hover:scale-110 transition-transform">
                        {a.influencerName?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors">{a.influencerName}</p>
                        <p className="text-[11px] font-bold text-slate-400 mt-1 uppercase tracking-tight">{a.username || 'No Handle'}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6 text-center">
                    <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl uppercase tracking-widest">{a.platform}</span>
                  </td>
                  <td className="px-10 py-6 text-center text-xs font-black text-slate-600">{(a.totalClicks || 0).toLocaleString()}</td>
                  <td className="px-10 py-6 text-center text-xs font-black text-slate-600">{(a.totalSubscriptions || 0).toLocaleString()}</td>
                  <td className="px-10 py-6 text-right text-sm font-black text-slate-900">₹{(a.totalRevenue || 0).toLocaleString()}</td>
                  <td className="px-10 py-6 text-center">
                    <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-xl">
                      {((a.totalSubscriptions / (a.totalClicks || 1)) * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-10 py-6 text-right">
                    <span className="px-4 py-1.5 bg-emerald-50 text-emerald-600 text-[9px] font-black uppercase tracking-widest rounded-xl border border-emerald-100/50">Active</span>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan="7" className="py-32 text-center">
                     <div className="flex flex-col items-center gap-4">
                        <div className="w-20 h-20 bg-slate-50 rounded-[30px] flex items-center justify-center text-slate-200">
                           <Users size={40} />
                        </div>
                        <div>
                          <h3 className="text-xl font-black text-slate-900">No Partners Found</h3>
                          <p className="text-slate-400 font-medium text-sm mt-1">Start by onboarding your first influencer to this workspace.</p>
                        </div>
                     </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Affiliates;
