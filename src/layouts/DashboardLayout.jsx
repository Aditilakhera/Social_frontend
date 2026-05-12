import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, ShoppingBag, BarChart3, Users, Settings, LogOut, 
  Menu, X, Bell, Search, Zap, ChevronRight, Activity, Cpu, DollarSign,
  Globe, Sparkles, ChevronDown, Check, Plus
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const DashboardLayout = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isWorkspaceOpen, setIsWorkspaceOpen] = useState(false);
  const { user, logout, switchWorkspace, syncProfile } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    syncProfile();
  }, []);

  const menuItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/dashboard' },
    { icon: <ShoppingBag size={20} />, label: 'Products', path: '/dashboard/products' },
    { icon: <Zap size={20} />, label: 'Campaigns', path: '/dashboard/campaigns' },
    { icon: <Users size={20} />, label: 'Affiliates', path: '/dashboard/affiliates' },
    { icon: <Activity size={20} />, label: 'Sessions', path: '/dashboard/sessions' },
    { icon: <Settings size={20} />, label: 'Settings', path: '/dashboard/settings' },
  ];

  const activeWorkspace = user?.workspaces?.find(w => w._id === user.activeWorkspace) || user?.workspaces?.[0];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="flex h-screen bg-[#f8fafc] text-slate-900 overflow-hidden font-medium">
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isCollapsed ? 88 : 280 }}
        className={`fixed lg:relative z-50 h-full bg-white border-r border-slate-200 flex flex-col transition-all duration-300 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 premium-gradient rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Zap size={22} className="text-white fill-white" />
            </div>
            {!isCollapsed && (
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-xl font-bold tracking-tight text-slate-900"
              >
                {activeWorkspace?.name || 'LuminaTrack'}
              </motion.span>
            )}
          </div>
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 hover:text-slate-900 transition-colors"
          >
            <ChevronRight className={`transition-transform duration-300 ${isCollapsed ? '' : 'rotate-180'}`} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <Link 
              key={item.label}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 group relative ${
                isActive(item.path) 
                ? 'bg-indigo-50 text-indigo-600' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <span className={`${isActive(item.path) ? 'scale-110' : 'group-hover:scale-110'} transition-transform`}>
                {item.icon}
              </span>
              {!isCollapsed && (
                <span className="font-semibold tracking-tight text-sm">{item.label}</span>
              )}
              {isActive(item.path) && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute right-0 w-1 h-6 bg-indigo-600 rounded-full"
                />
              )}
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-slate-100">
          <button 
            onClick={() => { logout(); navigate('/login'); }}
            className="flex items-center gap-4 px-4 py-3.5 w-full rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all duration-200 group"
          >
            <LogOut size={20} />
            {!isCollapsed && <span className="font-bold text-sm">Sign Out</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar */}
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200 flex items-center justify-between px-10 sticky top-0 z-30">
          <div className="flex items-center gap-6 flex-1">
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={24} />
            </button>
            
            {/* Workspace Switcher */}
            <div className="relative">
              <button 
                onClick={() => setIsWorkspaceOpen(!isWorkspaceOpen)}
                className="flex items-center gap-3 px-4 py-2 hover:bg-slate-50 rounded-xl transition-all group active:scale-95"
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-200">
                  {activeWorkspace?.name?.charAt(0).toUpperCase() || 'W'}
                </div>
                <div className="text-left hidden sm:block">
                  <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {activeWorkspace?.name || 'Select Workspace'}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    {user?.role?.replace('_', ' ') || 'Admin'} <ChevronDown size={10} />
                  </p>
                </div>
              </button>

              <AnimatePresence>
                {isWorkspaceOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsWorkspaceOpen(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute left-0 mt-2 w-64 bg-white border border-slate-100 rounded-2xl shadow-2xl shadow-slate-200/50 p-2 z-50 overflow-hidden"
                    >
                      <div className="px-3 py-2">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Workspaces</p>
                      </div>
                      <div className="space-y-1 max-h-[300px] overflow-y-auto">
                        {user?.workspaces?.map((ws) => (
                          <button
                            key={ws._id}
                            onClick={() => {
                              switchWorkspace(ws._id);
                              setIsWorkspaceOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${
                              ws._id === user.activeWorkspace 
                              ? 'bg-indigo-50 text-indigo-600' 
                              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold ${
                                ws._id === user.activeWorkspace ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'
                              }`}>
                                {ws.name.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-sm font-bold">{ws.name}</span>
                            </div>
                            {ws._id === user.activeWorkspace && <Check size={14} />}
                          </button>
                        ))}
                      </div>
                      <div className="mt-2 pt-2 border-t border-slate-50">
                        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all font-bold text-sm">
                          <Plus size={16} />
                          Create Workspace
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-full border border-indigo-100">
              <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Live Engine</span>
            </div>
            
            <button className="relative p-2 text-slate-400 hover:text-slate-900 transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-600 rounded-full border-2 border-white" />
            </button>

            <button className="flex items-center gap-3 pl-4 border-l border-slate-200 hover:opacity-80 transition-opacity active:scale-95 group">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">{user?.name || 'User'}</p>
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest">
                  {activeWorkspace?.plan?.toUpperCase() || 'FREE'} PLAN
                </p>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 shadow-sm group-hover:ring-2 ring-indigo-500/20 transition-all">
                <img src={`https://ui-avatars.com/api/?name=${user?.name || 'Mark'}&background=fff&color=6366f1`} alt="Avatar" />
              </div>
            </button>
          </div>
        </header>

        {/* Viewport */}
        <main className="flex-1 overflow-y-auto p-4 md:p-10 relative">
          {/* Background Pattern */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03]" 
            style={{ 
              backgroundImage: `radial-gradient(#6366f1 1px, transparent 1px)`, 
              backgroundSize: '32px 32px' 
            }} 
          />
          
          <div className="w-full space-y-10 relative z-10 px-4 md:px-10">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
