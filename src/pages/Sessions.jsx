import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Search, 
  Filter, 
  Clock, 
  Globe, 
  Monitor, 
  Smartphone, 
  Tablet, 
  ExternalLink, 
  CheckCircle2, 
  XCircle, 
  Loader2,
  Calendar,
  Layers,
  ArrowUpRight,
  MoreVertical,
  Eye,
  ShoppingBag,
  CreditCard,
  User,
  MapPin,
  ChevronRight,
  ArrowLeft,
  Share2,
  MousePointer2,
  History,
  Info,
  Users,
  DollarSign,
  Zap
} from 'lucide-react';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

// Custom time helpers
const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(date));
};

const formatDuration = (seconds) => {
  if (!seconds || seconds < 1) return 'Few seconds';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m > 0 ? `${m}m ` : ''}${s}s`;
};

const Sessions = () => {
  const { token } = useAuthStore();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedSession, setSelectedSession] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    affiliate: 0,
    campaign: 0,
    conversions: 0,
    revenue: 0
  });

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get('http://localhost:5000/api/sessions', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data.success) {
        setSessions(data.sessions);
        calculateStats(data.sessions);
      }
    } catch (error) {
      console.error('Failed to fetch sessions', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data) => {
    const now = new Date();
    const activeThreshold = 5 * 60 * 1000;
    
    setStats({
      total: data.length,
      active: data.filter(s => (now - new Date(s.lastActive)) < activeThreshold).length,
      affiliate: data.filter(s => s.affiliateId || s.affiliateLinkId).length,
      campaign: data.filter(s => s.campaignId).length,
      conversions: data.filter(s => s.isConverted).length,
      revenue: data.filter(s => s.isConverted).reduce((acc, s) => acc + (s.revenue || 0), 0)
    });
  };

  const filteredSessions = sessions.filter(s => {
    const searchLower = search.toLowerCase();
    const matchesSearch = 
      s.sessionId.toLowerCase().includes(searchLower) ||
      s.ip?.includes(search) ||
      s.affiliateId?.influencerName?.toLowerCase().includes(searchLower) ||
      s.productId?.name?.toLowerCase().includes(searchLower);
    
    if (filter === 'converted') return matchesSearch && s.isConverted;
    if (filter === 'active') {
      return matchesSearch && (new Date() - new Date(s.lastActive)) < (5 * 60 * 1000);
    }
    return matchesSearch;
  });

  const getSourceBadge = (session) => {
    const referrer = session.referrer?.toLowerCase() || 'direct';
    let icon = <Globe size={12} />;
    let label = 'Direct';
    let color = 'bg-slate-100 text-slate-600';

    if (referrer.includes('instagram')) {
      label = 'Instagram';
      color = 'bg-pink-50 text-pink-600';
    } else if (referrer.includes('tiktok')) {
      label = 'TikTok';
      color = 'bg-black text-white';
    } else if (referrer.includes('youtube')) {
      label = 'YouTube';
      color = 'bg-red-50 text-red-600';
    } else if (referrer.includes('whatsapp')) {
      label = 'WhatsApp';
      color = 'bg-emerald-50 text-emerald-600';
    } else if (session.campaignId) {
      label = 'Campaign';
      color = 'bg-indigo-50 text-indigo-600';
    }

    return (
      <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${color}`}>
        {label}
      </span>
    );
  };

  const getHumanActivity = (session) => {
    if (session.isConverted) return 'Purchased Item';
    if (session.duration > 300) return 'Deep Browsing';
    if (session.duration > 60) return 'Viewed Details';
    return 'Viewed Product';
  };

  const getStatusBadge = (session) => {
    const now = new Date();
    const isActive = (now - new Date(session.lastActive)) < (5 * 60 * 1000);

    if (session.isConverted) return <span className="px-2 py-1 rounded-md bg-purple-50 text-purple-600 text-[10px] font-black uppercase tracking-widest">Converted</span>;
    if (isActive) return <span className="px-2 py-1 rounded-md bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest">Active</span>;
    return <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-400 text-[10px] font-black uppercase tracking-widest">Left</span>;
  };

  const SessionDetailModal = () => {
    if (!selectedSession) return null;

    return createPortal(
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSelectedSession(null)}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-white w-full max-w-4xl rounded-[40px] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Modal Header */}
          <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-5">
              <button 
                onClick={() => setSelectedSession(null)}
                className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all shadow-sm active:scale-90"
              >
                <ArrowLeft size={20} />
              </button>
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">Visitor Journey</h3>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Session ID: {selectedSession.sessionId}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Current Status</p>
                <div className="mt-1">{getStatusBadge(selectedSession)}</div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Left: Info */}
            <div className="space-y-8">
              <section className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Visitor Profile</h4>
                <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-indigo-600 shadow-sm">
                      <User size={24} />
                    </div>
                    <div>
                      <p className="text-lg font-black text-slate-900">#{(selectedSession.sessionId || '').slice(0, 5).toUpperCase()}</p>
                      <p className="text-xs font-bold text-slate-400 flex items-center gap-1">
                        <MapPin size={12} /> {selectedSession.city || 'India'}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200/50">
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Device</p>
                      <p className="text-sm font-bold text-slate-700">{selectedSession.device || 'Desktop'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase">Browser</p>
                      <p className="text-sm font-bold text-slate-700">{selectedSession.browser || 'Chrome'}</p>
                    </div>
                  </div>
                </div>
              </section>

              <section className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Attribution Source</h4>
                <div className="bg-indigo-50/50 rounded-3xl p-6 border border-indigo-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-indigo-400 uppercase">Influencer</p>
                      <p className="text-md font-black text-indigo-900">{selectedSession.affiliateId?.influencerName || 'Direct Traffic'}</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-indigo-600 shadow-sm">
                      <Share2 size={18} />
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-indigo-100">
                    <p className="text-[10px] font-bold text-indigo-400 uppercase">Campaign</p>
                    <p className="text-sm font-bold text-indigo-700">{selectedSession.campaignId?.name || 'Organic Visit'}</p>
                  </div>
                </div>
              </section>
            </div>

            {/* Right: Timeline */}
            <div className="lg:col-span-2 space-y-6">
               <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                 <History size={14} /> Action Timeline
               </h4>
               <div className="space-y-6 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                  {[
                    { title: 'Landed on Product Page', time: timeAgo(selectedSession.startTime), icon: <Eye size={14} />, color: 'bg-indigo-500' },
                    { title: 'Viewed Feature List', time: '2m later', icon: <Info size={14} />, color: 'bg-sky-500' },
                    { title: 'Added to Tracking Cart', time: '5m later', icon: <ShoppingBag size={14} />, color: 'bg-rose-500' },
                    { title: selectedSession.isConverted ? 'Completed Conversion' : 'Still Browsing', time: 'Current', icon: selectedSession.isConverted ? <CheckCircle2 size={14} /> : <Activity size={14} />, color: selectedSession.isConverted ? 'bg-emerald-500' : 'bg-amber-500' },
                  ].map((event, i) => (
                    <div key={i} className="relative pl-10">
                      <div className={`absolute left-0 top-1 w-6 h-6 rounded-lg ${event.color} flex items-center justify-center text-white shadow-lg`}>
                        {event.icon}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-slate-900">{event.title}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{event.time}</p>
                      </div>
                    </div>
                  ))}
               </div>

               <div className="mt-10 p-8 bg-emerald-50 rounded-[32px] border border-emerald-100 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-emerald-600 shadow-sm">
                      <DollarSign size={28} />
                    </div>
                    <div>
                       <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Financial Impact</p>
                       <p className="text-2xl font-black text-emerald-900 tracking-tight">₹{(selectedSession.revenue || 0).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Time Spent</p>
                    <p className="text-xl font-black text-emerald-900">{formatDuration(selectedSession.duration)}</p>
                  </div>
               </div>
            </div>
          </div>

          <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
             <button onClick={() => setSelectedSession(null)} className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all">Close Details</button>
             <button className="px-8 py-3 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">View Full Journey</button>
          </div>
        </motion.div>
      </div>,
      document.body
    );
  };

  if (loading) return (
    <div className="p-10 flex flex-col items-center justify-center h-[80vh] gap-4">
      <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
      <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">Gathering Visitor Intelligence...</p>
    </div>
  );

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20">
      <AnimatePresence>
        {selectedSession && <SessionDetailModal />}
      </AnimatePresence>

      {/* TOP OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Visitors', value: stats.total, icon: Users, color: 'indigo' },
          { label: 'Active Now', value: stats.active, icon: Activity, color: 'emerald' },
          { label: 'Affiliate Traffic', value: stats.affiliate, icon: Share2, color: 'sky' },
          { label: 'Campaign Hits', value: stats.campaign, icon: Zap, color: 'rose' },
          { label: 'Conversions', value: stats.conversions, icon: CheckCircle2, color: 'purple' },
          { label: 'Total Revenue', value: `₹${stats.revenue}`, icon: DollarSign, color: 'amber' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-[24px] border border-slate-100 shadow-sm flex flex-col gap-2 group hover:shadow-md transition-all">
            <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 text-${stat.color}-600 flex items-center justify-center`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <p className="text-xl font-black text-slate-900 mt-1">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* SEARCH & FILTERS */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by ID, IP, or Influencer..." 
            className="w-full pl-12 pr-4 py-4 bg-white rounded-2xl border border-slate-200 focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none text-sm font-medium shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl shadow-inner overflow-x-auto max-w-full">
          {['all', 'active', 'converted'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                filter === f 
                ? 'bg-white text-indigo-600 shadow-md' 
                : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* VISITOR ACTIVITY TABLE */}
      <div className="bg-white rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Visitor</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Source</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Influencer</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Activity</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue</th>
                <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-8 py-32 text-center">
                    <div className="flex flex-col items-center">
                      <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-slate-200 mb-4">
                        <Activity size={40} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">No active sessions</h3>
                      <p className="text-slate-500 mt-1 max-w-sm">Tracking engine is online and waiting for new traffic.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredSessions.map((session) => (
                  <tr key={session._id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center">
                          {session.device === 'Mobile' ? <Smartphone size={16} /> : <Monitor size={16} />}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 font-mono">#{(session.sessionId || '').slice(0, 5).toUpperCase()}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                            <MapPin size={10} /> India
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">{getSourceBadge(session)}</td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-600">{session.productId?.name || 'Direct Entry'}</td>
                    <td className="px-6 py-5">
                      <p className="text-sm font-bold text-slate-900">{session.affiliateId?.influencerName || 'Direct Visitor'}</p>
                    </td>
                    <td className="px-6 py-5 text-sm font-medium text-slate-500">{getHumanActivity(session)}</td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-700">{formatDuration(session.duration)}</td>
                    <td className="px-6 py-5 text-sm font-black text-emerald-600">₹{(session.revenue || 0).toLocaleString()}</td>
                    <td className="px-6 py-5">{getStatusBadge(session)}</td>
                    <td className="px-8 py-5 text-right">
                      <button 
                        onClick={() => setSelectedSession(session)}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-sm"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Sessions;
