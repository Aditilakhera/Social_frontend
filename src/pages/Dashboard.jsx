import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { 
  DollarSign, 
  Target, 
  MousePointer2, 
  Users, 
  Zap, 
  Package, 
  TrendingUp, 
  ArrowUpRight,
  ShoppingCart,
  Layers,
  ChevronRight,
  ExternalLink,
  Activity,
  Award
} from 'lucide-react';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [overviewData, setOverviewData] = useState({
    revenue: 0,
    conversions: 0,
    clicks: 0,
    conversionRate: 0,
    activeInfluencers: 0,
    bestProduct: 'N/A'
  });
  const [topInfluencers, setTopInfluencers] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);
  const [campaigns, setCampaigns] = useState([]);

  const [graphData, setGraphData] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    fetchGraphData();
  }, [user?.activeWorkspace]);

  const fetchGraphData = async () => {
    try {
      const token = localStorage.getItem('token');
      const { data } = await axios.get('http://localhost:5000/api/analytics/graph-data', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGraphData(data);
    } catch (error) {
      console.error('Error fetching graph data:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [overviewRes, affiliatesRes, productsRes, campaignsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/analytics/overview', config),
        axios.get('http://localhost:5000/api/affiliates', config),
        axios.get('http://localhost:5000/api/products', config),
        axios.get('http://localhost:5000/api/campaigns', config).catch(() => ({ data: [] }))
      ]);

      setOverviewData({
        revenue: overviewRes.data.revenue || 0,
        conversions: overviewRes.data.conversions || 0,
        clicks: overviewRes.data.clicks || 0,
        conversionRate: overviewRes.data.conversionRate || 0,
        activeInfluencers: affiliatesRes.data.length || 0,
        bestProduct: productsRes.data[0]?.name || 'N/A'
      });

      setTopInfluencers(affiliatesRes.data.slice(0, 5));
      setTopProducts(productsRes.data.slice(0, 5));
      setCampaigns(campaignsRes.data.slice(0, 5));

      setLoading(false);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setLoading(false);
    }
  };

  const kpiCards = [
    { label: 'Total Revenue', value: `₹${overviewData.revenue.toLocaleString()}`, trend: '+12.5%', icon: <DollarSign size={18} />, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Conversions', value: overviewData.conversions, trend: '+8.2%', icon: <ShoppingCart size={18} />, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Clicks', value: overviewData.clicks.toLocaleString(), trend: '+24.1%', icon: <MousePointer2 size={18} />, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Conversion Rate', value: `${overviewData.conversionRate}%`, trend: '+1.4%', icon: <Target size={18} />, color: 'bg-rose-50 text-rose-600' },
    { label: 'Active Influencers', value: overviewData.activeInfluencers, trend: '+3', icon: <Users size={18} />, color: 'bg-amber-50 text-amber-600' },
    { label: 'Top Product', value: overviewData.bestProduct, trend: 'Best ROI', icon: <Package size={18} />, color: 'bg-slate-900 text-white' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Loading Intelligence...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Executive Overview</h1>
          <p className="text-sm text-slate-400 font-medium mt-1">Real-time performance & ROI monitoring</p>
        </div>
        <div className="flex gap-3">
          <button className="px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all shadow-sm">
            Export Data
          </button>
          <button className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
            Manage Campaigns
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiCards.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className={`p-2.5 rounded-xl ${stat.color} shadow-sm group-hover:scale-110 transition-transform`}>
                {stat.icon}
              </div>
              <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-0.5">
                <ArrowUpRight size={12} />
                {stat.trend}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-xl font-bold text-slate-900 mt-1 truncate">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Leaderboards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Influencers */}
        <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Users size={16} /></div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Top Influencers</h3>
            </div>
            <button className="text-[10px] font-bold text-indigo-600 hover:underline">View All</button>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Influencer</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Clicks</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Subs</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topInfluencers.length > 0 ? topInfluencers.map((inf) => (
                  <tr key={inf._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 font-bold text-xs">
                          {inf.influencerName?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-900">{inf.influencerName}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{inf.platform}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600 text-center">{inf.totalClicks?.toLocaleString() || 0}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600 text-center">{inf.totalConversions || 0}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">
                        ₹{(inf.totalRevenue || 0).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-[10px] font-bold text-slate-300 italic">No influencer data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
          <div className="p-6 border-b border-slate-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Package size={16} /></div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Top Selling Products</h3>
            </div>
            <button className="text-[10px] font-bold text-indigo-600 hover:underline">Manage Catalog</button>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50">
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Clicks</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Sales</th>
                  <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {topProducts.length > 0 ? topProducts.map((prod) => (
                  <tr key={prod._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
                          <Package size={14} />
                        </div>
                        <p className="text-xs font-bold text-slate-900">{prod.name}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600 text-center">{(prod.performance?.clicks || 0).toLocaleString()}</td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600 text-center">{prod.performance?.conversions || 0}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                        ₹{(prod.performance?.revenue || 0).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan="4" className="px-6 py-10 text-center text-[10px] font-bold text-slate-300 italic">No product data available</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Middle Layer: Recent Activity & Small Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Conversions */}
        <div className="lg:col-span-2 bg-white rounded-[24px] border border-slate-100 shadow-sm p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><Activity size={16} /></div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Recent Conversion Events</h3>
            </div>
            <div className="px-3 py-1 bg-indigo-50 rounded-full text-[10px] font-bold text-indigo-600 animate-pulse">Live Engine Active</div>
          </div>
          
          <div className="space-y-4">
            {recentActivities.map((act) => (
              <div key={act.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl hover:bg-slate-100/50 transition-all cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${
                    act.type === 'sale' ? 'bg-emerald-100 text-emerald-600' : 
                    act.type === 'sub' ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {act.user.charAt(0)}
                  </div>
                  <div>
                    <p className="text-xs text-slate-900 font-medium">
                      <span className="font-bold">{act.user}</span> {act.event}
                      {act.amount && <span className="ml-2 font-bold text-emerald-600">→ {act.amount}</span>}
                    </p>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight mt-0.5">{act.time}</p>
                  </div>
                </div>
                <ChevronRight size={14} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
              </div>
            ))}
          </div>
        </div>

        {/* High Performance Badge / Quick Stat */}
        <div className="bg-slate-900 rounded-[24px] shadow-2xl p-8 flex flex-col justify-between text-white relative overflow-hidden">
           <Zap className="absolute -right-4 -top-4 w-32 h-32 text-white/5 rotate-12" />
           <div>
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center mb-6">
                <Award size={20} className="text-white" />
             </div>
             <h3 className="text-lg font-bold tracking-tight">Best Campaign ROI</h3>
             <p className="text-slate-400 text-xs mt-2 font-medium">Influencer "Sarah Jenkins" achieved a record 42% ROI on the Winter Headphones launch.</p>
           </div>
           <div className="mt-10">
             <div className="flex justify-between items-end">
               <div>
                 <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Net Profit</p>
                 <p className="text-2xl font-bold mt-1">₹42,300</p>
               </div>
               <div className="flex items-center gap-2 bg-indigo-600 px-3 py-1 rounded-lg text-[10px] font-bold">
                 +18% Monthly
               </div>
             </div>
           </div>
        </div>
      </div>

      {/* Bottom Table: Campaigns */}
      <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Layers size={16} /></div>
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Campaign Performance</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Campaign</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Clicks</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Conversions</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Revenue</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">ROI</th>
                <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {[
                { name: 'Winter Electronics Launch', clicks: '12,400', conv: 450, rev: '₹1,45,000', roi: '14.2%', status: 'Active', color: 'bg-emerald-100 text-emerald-600' },
                { name: 'Spring Fashion Week', clicks: '8,200', conv: 180, rev: '₹54,000', roi: '8.4%', status: 'Draft', color: 'bg-slate-100 text-slate-600' },
                { name: 'Influencer Gift Guide', clicks: '15,000', conv: 820, rev: '₹2,10,000', roi: '22.1%', status: 'Active', color: 'bg-emerald-100 text-emerald-600' },
              ].map((camp, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors cursor-pointer group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-lg shadow-indigo-200" />
                      <p className="text-xs font-bold text-slate-900">{camp.name}</p>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-xs font-semibold text-slate-600 text-center">{camp.clicks}</td>
                  <td className="px-8 py-6 text-xs font-semibold text-slate-600 text-center">{camp.conv}</td>
                  <td className="px-8 py-6 text-right font-bold text-slate-900 text-xs">{camp.rev}</td>
                  <td className="px-8 py-6 text-center">
                    <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">{camp.roi}</span>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg ${camp.color}`}>
                      {camp.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
