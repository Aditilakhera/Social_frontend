import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, 
  MousePointer2, 
  DollarSign, 
  CreditCard, 
  Share2,
  Calendar,
  Globe,
  Video,
  Mail,
  ExternalLink,
  Copy,
  Package,
  TrendingUp
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

const AffiliateProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [affiliate, setAffiliate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAffiliate = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/affiliates/${id}`);
        setAffiliate(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchAffiliate();
  }, [id]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // Optional: toast
  };

  if (loading) return <div className="p-8">Loading Profile...</div>;
  if (!affiliate) return <div className="p-8">Affiliate not found</div>;

  const timelineData = [
    { name: 'Day 1', clicks: 45, revenue: 1200 },
    { name: 'Day 2', clicks: 52, revenue: 2100 },
    { name: 'Day 3', clicks: 38, revenue: 800 },
    { name: 'Day 4', clicks: 65, revenue: 3500 },
    { name: 'Day 5', clicks: 48, revenue: 1900 },
    { name: 'Day 6', clicks: 70, revenue: 4200 },
    { name: 'Day 7', clicks: 55, revenue: 2800 },
  ];

  return (
    <div className="p-8 max-w-[1400px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Back Button & Header */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/dashboard/affiliates')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Influencers
        </button>
        <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-bold uppercase tracking-wider border border-indigo-100">
          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-pulse" />
          Verified Partner
        </div>
      </div>

      {/* Hero Section */}
      <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-8">
        <div className="w-24 h-24 rounded-2xl bg-slate-900 flex items-center justify-center text-white text-4xl font-bold shadow-lg shadow-slate-200">
          {(affiliate.influencerName || 'I').charAt(0)}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{affiliate.influencerName}</h1>
            <span className="px-3 py-1 bg-slate-50 text-slate-500 rounded-lg text-xs font-bold border border-slate-100 uppercase tracking-widest">
              {affiliate.platform}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 mt-4 text-slate-500 text-sm font-medium">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-400" />
              {affiliate.email}
            </div>
            <div className="flex items-center gap-2">
              <AtSign className="w-4 h-4 text-slate-400" />
              {affiliate.username || 'No handle'}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              Joined {new Date(affiliate.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all">
            Manage Links
          </button>
          <button className="p-3 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-slate-900 transition-all">
            <ExternalLink className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {[
          { label: 'Aggregate Revenue', value: `₹${(affiliate.totalRevenue || 0).toLocaleString()}`, icon: DollarSign, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Total Clicks', value: (affiliate.totalClicks || 0).toLocaleString(), icon: MousePointer2, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Subscriptions', value: (affiliate.totalSubscriptions || 0).toLocaleString(), icon: CreditCard, color: 'text-indigo-600', bg: 'bg-indigo-50' },
          { label: 'Overall Conv Rate', value: `${((affiliate.totalSubscriptions / (affiliate.totalClicks || 1)) * 100).toFixed(1)}%`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-4`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">{stat.label}</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1 tracking-tight">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Product Performance View */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">Product Breakdown</h3>
            <p className="text-slate-500 text-sm font-medium mt-1">Detailed performance per assigned product.</p>
          </div>
          <div className="p-2 bg-slate-50 rounded-xl">
             <Package className="text-slate-400" size={20} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Product</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Commission</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Clicks</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Subs</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Conv %</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Referral Link</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {affiliate.products && affiliate.products.map((p, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Package size={14} />
                      </div>
                      <span className="text-sm font-bold text-slate-900">{p.productName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="px-2 py-1 bg-emerald-50 text-emerald-600 rounded text-[10px] font-bold border border-emerald-100">
                      {p.commission}%
                    </span>
                  </td>
                  <td className="px-8 py-5 text-center text-sm font-semibold text-slate-600">{(p.clicks || 0).toLocaleString()}</td>
                  <td className="px-8 py-5 text-center text-sm font-semibold text-slate-600">{(p.subscriptions || 0).toLocaleString()}</td>
                  <td className="px-8 py-5 text-right text-sm font-bold text-slate-900">₹{(p.revenue || 0).toLocaleString()}</td>
                  <td className="px-8 py-5 text-center">
                    <span className="text-[11px] font-bold text-slate-600">
                      {((p.subscriptions / (p.clicks || 1)) * 100).toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <code className="text-[10px] bg-slate-100 px-2 py-1 rounded text-slate-500 font-medium truncate max-w-[150px]">
                        {p.referralLink}
                      </code>
                      <button 
                        onClick={() => copyToClipboard(p.referralLink)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 transition-colors"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Aggregate Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2 tracking-tight">
            <MousePointer2 className="w-5 h-5 text-blue-500" />
            Performance Timeline
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="clicks" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorClicks)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
          <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2 tracking-tight">
            <DollarSign className="w-5 h-5 text-emerald-500" />
            Revenue Growth
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AffiliateProfile;
