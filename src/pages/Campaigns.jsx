import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Link as LinkIcon, ExternalLink, Globe, Copy, CheckCircle, Loader2, X, Target } from 'lucide-react';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const Campaigns = () => {
  const { token, user } = useAuthStore();
  const [campaigns, setCampaigns] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    platform: '',
    budget: '',
    productId: ''
  });

  const platforms = ['FACEBOOK', 'INSTAGRAM', 'GOOGLE', 'LINKEDIN', 'YOUTUBE', 'WHATSAPP', 'OTHER'];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [campRes, prodRes] = await Promise.all([
        axios.get('http://localhost:5000/api/campaigns', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:5000/api/products', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      setCampaigns(campRes.data);
      setProducts(prodRes.data);
    } catch (error) {
      console.error('Failed to fetch data', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await axios.post('http://localhost:5000/api/campaigns', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCampaigns([...campaigns, data]);
      setShowModal(false);
      setFormData({ name: '', platform: '', budget: '', productId: '' });
    } catch (error) {
      console.error('Failed to create campaign', error);
      alert(error.response?.data?.message || 'Failed to create campaign');
    } finally {
      setSubmitting(false);
    }
  };

  const copyToClipboard = (link, id) => {
    navigator.clipboard.writeText(link);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Campaigns</h1>
          <p className="text-slate-500 mt-1">Manage and track your marketing campaigns</p>
        </div>
        {(user?.role === 'COMPANY_ADMIN' || user?.role === 'SUPER_ADMIN') && (
          <button 
            onClick={() => setShowModal(true)}
            className="px-6 py-3 premium-gradient text-white rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-indigo-500/20 hover:scale-105 transition-transform"
          >
            <Plus size={20} />
            New Campaign
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {campaigns.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
            <Target size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">No campaigns yet</h3>
            <p className="text-slate-500">Create your first campaign to start tracking results</p>
          </div>
        ) : (
          campaigns.map((campaign) => (
            <motion.div 
              key={campaign._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Target size={28} />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">{campaign.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded text-slate-500 uppercase">{campaign.platform}</span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-sm font-medium text-indigo-500">{campaign.productId?.name || 'Unknown Product'}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-8 px-4">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Budget</p>
                  <p className="font-bold text-slate-900 dark:text-white">${campaign.budget}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Status</p>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    campaign.status === 'ACTIVE' 
                    ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400' 
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}>
                    {campaign.status}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden lg:block">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mb-1">Campaign Link</p>
                  <div className="bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-xl text-xs font-mono text-slate-500 border border-slate-100 dark:border-slate-700 max-w-[200px] truncate">
                    {`http://localhost:5000/api/track/c/${campaign._id}`}
                  </div>
                </div>
                <button 
                  onClick={() => copyToClipboard(`http://localhost:5000/api/track/c/${campaign._id}`, campaign._id)}
                  className="px-4 py-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 transition-all relative group flex items-center gap-2 border border-indigo-100 dark:border-indigo-500/20 shadow-sm"
                >
                  {copied === campaign._id ? (
                    <>
                      <CheckCircle size={18} />
                      <span className="text-xs font-bold">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={18} />
                      <span className="text-xs font-bold">Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Create Campaign Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800"
            >
              <div className="p-10">
                <div className="flex justify-between items-center mb-8">
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Create New Campaign</h2>
                  <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreateCampaign} className="space-y-5">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Campaign Name</label>
                    <input 
                      required
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 ring-indigo-500/20 border-none transition-all" 
                      placeholder="e.g. Summer Launch 2024"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Platform</label>
                      <select 
                        required
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 ring-indigo-500/20 border-none transition-all appearance-none cursor-pointer"
                        value={formData.platform}
                        onChange={e => setFormData({...formData, platform: e.target.value})}
                      >
                        <option value="">Select Platform</option>
                        {platforms.map(p => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Budget ($)</label>
                      <input 
                        required
                        type="number" 
                        className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 ring-indigo-500/20 border-none transition-all" 
                        placeholder="500"
                        value={formData.budget}
                        onChange={e => setFormData({...formData, budget: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Target Product</label>
                    <select 
                      required
                      className="w-full px-4 py-3.5 bg-slate-50 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 ring-indigo-500/20 border-none transition-all appearance-none cursor-pointer"
                      value={formData.productId}
                      onChange={e => setFormData({...formData, productId: e.target.value})}
                    >
                      <option value="">Choose a Product</option>
                      {products.map(product => (
                        <option key={product._id} value={product._id}>
                          {product.name} (${product.price})
                        </option>
                      ))}
                    </select>
                    {products.length === 0 && (
                      <p className="text-[10px] text-rose-500 font-bold mt-1 uppercase">Please add a product first!</p>
                    )}
                  </div>

                  <div className="flex gap-4 mt-8 pt-4">
                    <button 
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="flex-1 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      disabled={submitting || products.length === 0}
                      className="flex-1 py-4 premium-gradient text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/25 hover:scale-[1.02] transition-transform disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
                    >
                      {submitting ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
                      {submitting ? 'Creating...' : 'Create Campaign'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Campaigns;
