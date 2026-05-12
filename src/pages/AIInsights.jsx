import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Zap, TrendingUp, ShieldCheck, Sparkles, BrainCircuit, BarChart, ArrowRight } from 'lucide-react';

const AIInsights = () => {
  const insights = [
    { 
      title: 'Budget Optimization', 
      desc: 'Instagram Spring campaign is showing 45% lower CPA. Increase budget to capture high-intent traffic.', 
      type: 'STRATEGY',
      impact: 'HIGH',
      icon: <TrendingUp size={20} />,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100'
    },
    { 
      title: 'Fraud Detection', 
      desc: '15 suspicious sessions flagged from IP 192.168.x.x. Patterns indicate automated bot activity.', 
      type: 'SECURITY',
      impact: 'MEDIUM',
      icon: <ShieldCheck size={20} />,
      color: 'bg-rose-50 text-rose-600 border-rose-100'
    },
    { 
      title: 'Revenue Forecast', 
      desc: 'Predicting a 12% revenue surge over the next 48 hours based on current traffic velocity.', 
      type: 'FORECAST',
      impact: 'HIGH',
      icon: <BrainCircuit size={20} />,
      color: 'bg-indigo-50 text-indigo-600 border-indigo-100'
    },
  ];

  return (
    <div className="space-y-10 animate-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 text-indigo-600 mb-2">
            <Sparkles size={20} />
            <span className="text-xs font-bold uppercase tracking-widest">Neural Insights Engine</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">AI Intelligence</h1>
        </div>
        <button className="px-8 py-3.5 premium-gradient text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-500/20 hover:scale-[1.02] transition-all flex items-center gap-2">
          Run Analysis
          <Zap size={18} fill="white" />
        </button>
      </div>

      {/* Hero Insight */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card p-12 bg-white relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-50 rounded-full blur-[100px] -z-10 opacity-60" />
        
        <div className="flex flex-col lg:flex-row gap-16 items-center">
          <div className="flex-1 space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 rounded-full border border-indigo-100">
              <Sparkles size={14} className="text-indigo-600" />
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Global Performance Score</span>
            </div>
            <h2 className="text-5xl font-bold leading-[1.1] tracking-tight text-slate-900">
              Your growth velocity is <span className="text-indigo-600">24% higher</span> than the industry average.
            </h2>
            <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-2xl">
              Our AI engine has identified 12 new high-conversion paths. Your current ROI is projected to reach **4.8x** by end of month.
            </p>
            <div className="flex flex-wrap gap-8 pt-4">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Confidence Score</p>
                <p className="text-3xl font-bold text-slate-900">98.4%</p>
              </div>
              <div className="w-[1px] h-12 bg-slate-100" />
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Efficiency Gain</p>
                <p className="text-3xl font-bold text-indigo-600">+18.2%</p>
              </div>
            </div>
          </div>
          <div className="lg:w-1/3">
            <div className="relative p-10 bg-slate-50 rounded-[3rem] border border-slate-100 shadow-inner">
              <BrainCircuit size={120} className="text-indigo-600 opacity-20 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              <div className="space-y-6 relative z-10">
                {[70, 85, 92].map((val, i) => (
                  <div key={i} className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase text-slate-400">
                      <span>Parameter {i+1}</span>
                      <span>{val}%</span>
                    </div>
                    <div className="h-1.5 bg-white rounded-full overflow-hidden border border-slate-100">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${val}%` }}
                        className="h-full bg-indigo-600 rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Grid of Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {insights.map((insight, i) => (
          <motion.div 
            key={insight.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`premium-card p-10 border-t-4 border-t-indigo-600 space-y-6 group hover:border-t-indigo-400`}
          >
            <div className="flex justify-between items-start">
              <div className={`p-4 rounded-2xl ${insight.color.split(' ')[0]} ${insight.color.split(' ')[1]} shadow-sm`}>
                {insight.icon}
              </div>
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${insight.impact === 'HIGH' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                {insight.impact} IMPACT
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{insight.type}</p>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{insight.title}</h3>
              <p className="text-sm text-slate-500 font-medium leading-relaxed">
                {insight.desc}
              </p>
            </div>
            <button className="flex items-center gap-2 text-indigo-600 font-bold text-xs uppercase tracking-widest hover:translate-x-2 transition-transform">
              Execute Strategy
              <ArrowRight size={16} />
            </button>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AIInsights;
