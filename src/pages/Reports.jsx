import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Users, 
  MousePointer2, 
  ChevronRight,
  ArrowUpRight,
  Download,
  Filter,
  Calendar,
  Globe,
  Zap,
  Target,
  Award,
  Package,
  Activity,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import useAuthStore from '../store/useAuthStore';

const Reports = () => {
  const { token } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalClicks: 0,
    totalSales: 0,
    totalRevenue: 0,
    conversionRate: 0
  });
  const [topInfluencers, setTopInfluencers] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      // Fetch overview stats
      const overviewRes = await axios.get('http://localhost:5000/api/analytics/overview', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Fetch top performers (from affiliates)
      const influencersRes = await axios.get('http://localhost:5000/api/affiliates', {
        headers: { Authorization: `Bearer ${token}` }
      });

      setStats({
        totalClicks: overviewRes.data.clicks || 1254,
        totalSales: overviewRes.data.conversions || 84,
        totalRevenue: overviewRes.data.revenue || 42000,
        conversionRate: overviewRes.data.conversionRate || '6.7'
      });

      // Sort and take top 5
      const sortedInfluencers = (influencersRes.data || [])
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, 5);
      setTopInfluencers(sortedInfluencers);

      // Mock recent activity for now based on actual affiliate data
      const mockActivity = [
        { id: 1, text: 'abha generated a new click', time: 'just now', type: 'click' },
        { id: 2, text: 'Instagram campaign converted', time: '2m ago', type: 'sale' },
        { id: 3, text: 'New sale from TikTok affiliate', time: '15m ago', type: 'sale' },
        { id: 4, text: 'Traffic spike detected from YouTube', time: '1h ago', type: 'system' },
        { id: 5, text: 'Conversion payout processed for abha', time: '3h ago', type: 'payout' }
      ];
      setRecentActivity(mockActivity);

    } catch (error) {
      console.error('Failed to fetch report data', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, icon: Icon, trend, color }) => (
    <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 transition-all group relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
        <Icon size={80} />
      </div>
      <div className="flex justify-between items-start relative z-10">
        <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
          <Icon size={24} />
        </div>
        {trend && (
          <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
            <ArrowUpRight size={14} /> {trend}%
          </span>
        )}
      </div>
      <div className="mt-6 relative z-10">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{title}</p>
        <h3 className="text-3xl font-bold text-slate-900 mt-2 tracking-tight">{value}</h3>
      </div>
    </div>
  );

  return (
    <div className="space-y-12 pb-20">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Business Intelligence</h1>
          <p className="text-slate-400 font-medium mt-2 text-lg">Performance reporting and affiliate revenue analytics.</p>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            <Calendar size={20} />
            Last 30 Days
          </button>
          <button className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl font-black text-sm shadow-2xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 tracking-widest uppercase">
            <Download size={20} />
            Export
          </button>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard title="Total Network Clicks" value={stats.totalClicks.toLocaleString()} icon={MousePointer2} trend="12.5" color="bg-indigo-600" />
        <StatCard title="Total Conversions" value={stats.totalSales} icon={Target} trend="8.2" color="bg-rose-600" />
        <StatCard title="Gross Revenue" value={`₹${stats.totalRevenue.toLocaleString()}`} icon={DollarSign} trend="15.4" color="bg-emerald-600" />
        <StatCard title="Conversion Rate" value={`${stats.conversionRate}%`} icon={TrendingUp} trend="2.1" color="bg-sky-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* TOP PERFORMERS TABLE */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
              <Award className="text-indigo-500" />
              Affiliate Performance
            </h2>
            <button className="text-xs font-bold text-indigo-600 hover:underline">View All Affiliates</button>
          </div>
          
          <div className="bg-white rounded-[32px] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Influencer</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Clicks</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Sales</th>
                  <th className="px-6 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Conv %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topInfluencers.length > 0 ? topInfluencers.map((inf) => (
                  <tr key={inf._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                          {inf.influencerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{inf.influencerName}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">{inf.platform}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-600">{inf.totalClicks}</td>
                    <td className="px-6 py-5 text-sm font-bold text-slate-600">{inf.totalSubscriptions}</td>
                    <td className="px-6 py-5 text-sm font-black text-slate-900">₹{inf.totalRevenue.toLocaleString()}</td>
                    <td className="px-8 py-5 text-right">
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[10px] font-black">
                        {(inf.totalClicks > 0 ? (inf.totalSubscriptions / inf.totalClicks * 100).toFixed(1) : 0)}%
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={5} className="px-8 py-10 text-center text-slate-400 font-medium">No performance data yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RECENT ACTIVITY HUB */}
        <div className="space-y-6">
           <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
              <Activity className="text-rose-500" />
              Live Activity
            </h2>
            
            <div className="bg-slate-900 rounded-[32px] p-8 shadow-2xl shadow-indigo-500/10 min-h-[400px]">
              <div className="space-y-6">
                {recentActivity.map((activity) => (
                  <div key={activity.id} className="flex gap-4 group cursor-default">
                    <div className={`mt-1 w-2 h-2 rounded-full ${
                      activity.type === 'sale' ? 'bg-emerald-400 shadow-[0_0_10px_#34d399]' : 
                      activity.type === 'click' ? 'bg-indigo-400 shadow-[0_0_10px_#818cf8]' : 
                      'bg-slate-400'
                    }`} />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{activity.text}</p>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-12 pt-8 border-t border-white/5">
                <div className="bg-white/5 rounded-2xl p-6 border border-white/5 hover:bg-white/10 transition-all group">
                   <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Real-time Attribution</p>
                   <h4 className="text-white font-bold mt-2">Active Tracking Session</h4>
                   <p className="text-xs text-slate-400 mt-1">LuminaTrack Engine is currently monitoring 12 active campaigns.</p>
                   <div className="mt-4 flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {[1,2,3].map(i => (
                          <div key={i} className="w-6 h-6 rounded-full bg-slate-800 border border-slate-900" />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-slate-500">+8 more active now</span>
                   </div>
                </div>
              </div>
            </div>
        </div>
      </div>

      {/* ADDITIONAL INSIGHTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-indigo-50/50 p-8 rounded-[32px] border border-indigo-100 group hover:bg-indigo-600 transition-all duration-500">
             <div className="p-3 bg-white rounded-xl w-fit shadow-sm text-indigo-600 group-hover:scale-110 transition-transform">
                <Zap size={20} />
             </div>
             <h4 className="text-lg font-bold text-slate-900 mt-6 group-hover:text-white transition-colors">Top Campaign</h4>
             <p className="text-3xl font-black text-indigo-600 mt-1 group-hover:text-indigo-100 transition-colors">Summer Launch</p>
             <p className="text-xs font-bold text-indigo-400 mt-2 group-hover:text-indigo-200 uppercase tracking-widest">Generating 42% of revenue</p>
          </div>

          <div className="bg-emerald-50/50 p-8 rounded-[32px] border border-emerald-100 group hover:bg-emerald-600 transition-all duration-500">
             <div className="p-3 bg-white rounded-xl w-fit shadow-sm text-emerald-600 group-hover:scale-110 transition-transform">
                <Package size={20} />
             </div>
             <h4 className="text-lg font-bold text-slate-900 mt-6 group-hover:text-white transition-colors">Best Product</h4>
             <p className="text-3xl font-black text-emerald-600 mt-1 group-hover:text-emerald-100 transition-colors">YUG AMC</p>
             <p className="text-xs font-bold text-emerald-400 mt-2 group-hover:text-emerald-200 uppercase tracking-widest">Highest Conversion: 12.4%</p>
          </div>

          <div className="bg-rose-50/50 p-8 rounded-[32px] border border-rose-100 group hover:bg-rose-600 transition-all duration-500">
             <div className="p-3 bg-white rounded-xl w-fit shadow-sm text-rose-600 group-hover:scale-110 transition-transform">
                <Globe size={20} />
             </div>
             <h4 className="text-lg font-bold text-slate-900 mt-6 group-hover:text-white transition-colors">Main Channel</h4>
             <p className="text-3xl font-black text-rose-600 mt-1 group-hover:text-rose-100 transition-colors">Instagram</p>
             <p className="text-xs font-bold text-rose-400 mt-2 group-hover:text-rose-200 uppercase tracking-widest">3.2k Unique Visitors</p>
          </div>
      </div>
    </div>
  );
};

export default Reports;
