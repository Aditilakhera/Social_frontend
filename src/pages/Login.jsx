import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, ArrowRight, Zap } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await login(email, password);
    if (useAuthStore.getState().token) navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] p-6 relative overflow-hidden font-medium">
      {/* Background blobs */}
      <div className="absolute top-0 -left-10 w-96 h-96 bg-indigo-100 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-pulse"></div>
      <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-[80px] opacity-70 animate-pulse delay-1000"></div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-slate-200/60 p-12 z-10"
      >
        <div className="text-center mb-12">
          <div className="w-16 h-16 premium-gradient rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-indigo-500/20 mb-8">
            <Zap size={32} className="text-white fill-white" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Sign In</h1>
          <p className="text-slate-500 mt-3 text-sm font-medium">Welcome back to LuminaTrack Analytics</p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-rose-50 text-rose-600 rounded-2xl text-xs font-bold border border-rose-100 flex items-center gap-3"
          >
            <div className="w-1.5 h-1.5 bg-rose-600 rounded-full shrink-0" />
            {error}
          </motion.div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
              <input 
                type="email"
                placeholder="name@company.com"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 ring-indigo-500/10 focus:bg-white focus:border-indigo-500 transition-all outline-none text-sm"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
              <input 
                type="password"
                placeholder="••••••••"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 ring-indigo-500/10 focus:bg-white focus:border-indigo-500 transition-all outline-none text-sm"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 premium-gradient text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-4"
          >
            {loading ? 'Processing...' : 'Access Dashboard'}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="mt-10 text-center">
          <p className="text-slate-400 text-sm font-medium">
            Don't have an account? <Link to="/signup" className="text-indigo-600 font-bold hover:underline">Create for free</Link>
          </p>
        </div>
      </motion.div>

      <div className="fixed bottom-8 text-center w-full text-[10px] font-bold text-slate-300 uppercase tracking-[0.3em]">
        LuminaTrack Intelligence • 2026
      </div>
    </div>
  );
};

export default Login;
