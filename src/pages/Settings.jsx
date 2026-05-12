import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Palette, Globe, Settings as SettingsIcon, CreditCard, 
  Bell, Shield, Zap, ChevronRight, Upload, CheckCircle2, 
  ExternalLink, DollarSign, Smartphone, Lock, Eye, 
  Terminal, Code, Copy, Check, Loader2, Save
} from 'lucide-react';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('branding');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workspace, setWorkspace] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    affiliateDomain: '',
    primaryColor: '#6366f1',
    logo: ''
  });

  const { user, token, syncProfile } = useAuthStore();

  useEffect(() => {
    fetchWorkspace();
  }, [user?.activeWorkspace]);

  const fetchWorkspace = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/workspaces/active', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWorkspace(data);
      setFormData({
        name: data.name || '',
        companyName: data.companyName || '',
        affiliateDomain: data.affiliateDomain || '',
        primaryColor: data.primaryColor || '#6366f1',
        logo: data.logo || ''
      });
    } catch (error) {
      console.error('Failed to fetch workspace', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await axios.put(`http://localhost:5000/api/workspaces/${workspace._id}`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await syncProfile(); // Refresh global user state
      alert('Settings saved successfully');
    } catch (error) {
      console.error('Failed to save settings', error);
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const menuItems = [
    { id: 'branding', label: 'Branding', icon: Palette },
    { id: 'connection', label: 'Website Connection', icon: Globe },
    { id: 'rules', label: 'Affiliate Rules', icon: SettingsIcon },
    { id: 'payouts', label: 'Payouts', icon: DollarSign },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'advanced', label: 'Advanced', icon: Zap },
  ];

  if (loading) return (
    <div className="p-10 flex flex-col items-center justify-center h-[60vh] gap-4">
      <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Loading Brand Control Center...</p>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'branding':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Platform Name</label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Company Name</label>
                  <input 
                    type="text" 
                    value={formData.companyName} 
                    onChange={e => setFormData({...formData, companyName: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Affiliate Domain</label>
                  <div className="flex">
                    <span className="px-4 py-3 bg-slate-50 border border-r-0 border-slate-200 rounded-l-xl text-slate-400 font-bold text-sm">go.</span>
                    <input 
                      type="text" 
                      value={formData.affiliateDomain} 
                      onChange={e => setFormData({...formData, affiliateDomain: e.target.value})}
                      className="flex-1 px-4 py-3 rounded-r-xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none font-bold" 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Company Logo</label>
                  <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer group">
                    <div className="w-12 h-12 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-white group-hover:text-indigo-600 shadow-sm transition-all">
                      <Upload size={20} />
                    </div>
                    <p className="text-xs font-bold text-slate-500">Drag logo here or click to upload</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Primary Brand Color</label>
                  <div className="flex items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl">
                    <div className="w-10 h-10 rounded-lg cursor-pointer" style={{ backgroundColor: formData.primaryColor }} />
                    <input 
                      type="text" 
                      value={formData.primaryColor} 
                      onChange={e => setFormData({...formData, primaryColor: e.target.value})}
                      className="flex-1 font-mono font-bold text-slate-700 uppercase outline-none" 
                    />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden group">
               <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
                 <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center backdrop-blur-xl">
                      <Eye size={32} className="text-indigo-400" />
                    </div>
                    <div>
                      <h4 className="text-xl font-bold tracking-tight">Live Preview</h4>
                      <p className="text-slate-400 text-sm mt-1">See how your brand looks to affiliates.</p>
                    </div>
                 </div>
                 <button className="px-8 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-xl font-bold text-sm shadow-xl shadow-indigo-500/20 transition-all active:scale-95">Open Partner Portal</button>
               </div>
               <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px] pointer-events-none" />
            </div>
          </div>
        );
      case 'connection':
        return (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-emerald-50 border border-emerald-100 p-8 rounded-[32px] flex items-center justify-between group">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-emerald-600 shadow-sm group-hover:scale-110 transition-transform">
                    <Globe size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-emerald-900">{formData.affiliateDomain || 'Not set'}</h4>
                    <p className="text-xs font-bold text-emerald-600 uppercase tracking-widest mt-1 flex items-center gap-1">
                      <CheckCircle2 size={12} /> Connected & Verified
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-indigo-50 border border-indigo-100 p-8 rounded-[32px] flex items-center justify-between group">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-110 transition-transform">
                    <Zap size={28} />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-indigo-900">Tracking Engine</h4>
                    <p className="text-xs font-bold text-indigo-600 uppercase tracking-widest mt-1 flex items-center gap-1">
                      <CheckCircle2 size={12} /> Receiving Data
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'advanced':
        return (
          <div className="space-y-8">
            <div className="bg-slate-950 rounded-[32px] p-10 relative overflow-hidden group shadow-2xl border border-white/5">
                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-indigo-400 backdrop-blur-xl">
                        <Terminal size={24} />
                      </div>
                      <div>
                        <h4 className="text-xl font-bold text-white tracking-tight">Tracking SDK</h4>
                        <p className="text-slate-500 text-sm mt-1">Manual integration for custom platforms.</p>
                      </div>
                    </div>
                  </div>
                  <pre className="p-6 bg-black/40 rounded-2xl border border-white/5 text-indigo-400 font-mono text-sm overflow-x-auto whitespace-pre-wrap">
                    {`<script src="http://localhost:5000/sdk.js?workspaceId=${workspace._id}"></script>`}
                  </pre>
                </div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[120px] pointer-events-none group-hover:bg-indigo-500/20 transition-all duration-1000" />
            </div>
          </div>
        );
      default:
        return (
          <div className="bg-white border border-slate-100 rounded-[32px] p-20 flex flex-col items-center justify-center text-center">
             <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-300 mb-6">
                <SettingsIcon size={40} />
             </div>
             <h3 className="text-2xl font-bold text-slate-900">Section Coming Soon</h3>
             <p className="text-slate-500 mt-2 max-w-sm">We are refining this section to provide the best business management experience.</p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-10 pb-20 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Control Center</h1>
          <p className="text-slate-400 font-medium mt-2 text-lg">Manage your affiliate business configuration and tracking.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 tracking-widest uppercase flex items-center gap-2 disabled:opacity-50"
        >
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 group ${
                activeTab === item.id 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20' 
                : 'text-slate-500 hover:bg-white hover:text-slate-900'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'} />
              <span className="font-bold text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 min-h-[600px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Settings;
