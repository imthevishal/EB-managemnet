
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Activity, Shield, Users, ArrowRight, Menu, BarChart3, Globe, ShieldAlert, User as UserIcon } from 'lucide-react';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      {/* Top Navigation */}
      <header className="absolute top-0 left-0 w-full z-50 px-6 py-6 md:px-12 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-indigo-600 p-1.5 rounded-lg shadow-lg shadow-indigo-200">
            <Zap size={24} className="text-white fill-current" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-xl font-black text-gray-900 tracking-tighter uppercase">VOLTFLOW</span>
            <span className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">Digital Grid Management</span>
          </div>
        </div>

        <nav className="hidden lg:flex items-center space-x-8 text-xs font-bold uppercase tracking-widest text-gray-600">
          <a href="#" className="hover:text-indigo-600 transition-colors">Infrastructure</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Smart Billing</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Network Status</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
        </nav>

        <div className="flex items-center space-x-4">
          {/* Top Button: Only for Operators/Admin as requested */}
          <button 
            onClick={() => navigate('/login?role=ADMIN')}
            className="flex items-center space-x-2 px-6 py-3 bg-indigo-950 text-white text-xs font-black uppercase tracking-widest rounded-lg hover:bg-black transition-all shadow-xl shadow-indigo-950/20"
          >
            <ShieldAlert size={16} />
            <span>Operator Portal</span>
          </button>
          {/* Menu button removed as per request */}
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative h-screen min-h-[750px] flex items-center justify-center lg:justify-start lg:px-24 overflow-hidden">
        {/* Background Image Layer - High Voltage Pylons / Grid */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{ 
            backgroundImage: 'url("https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=2070&auto=format&fit=crop")',
          }}
        >
          <div className="absolute inset-0 bg-black/20 lg:bg-transparent lg:bg-gradient-to-r lg:from-indigo-900/10 lg:to-transparent"></div>
        </div>

        {/* Content Box - Dedicated to Consumer Access */}
        <div className="relative z-10 w-full max-w-2xl bg-white/95 backdrop-blur-md p-12 lg:p-20 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.25)] rounded-sm animate-in fade-in slide-in-from-left-12 duration-1000 border-l-8 border-indigo-600">
          <p className="text-indigo-600 text-[10px] font-black uppercase tracking-[0.3em] mb-6 flex items-center">
            <span className="w-8 h-[2px] bg-indigo-600 mr-4"></span>
            Consumer Gateway
          </p>
          <h1 className="text-5xl lg:text-7xl font-black text-[#1a2b3c] leading-[1.1] mb-8 tracking-tight">
            The Next-Gen <br />
            Electricity Grid
          </h1>
          <p className="text-gray-500 text-lg leading-relaxed mb-10 font-medium">
            Monitor your home's power usage, settle monthly bills instantly, and report service outages directly to our engineering teams.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <button 
              onClick={() => navigate('/login?role=USER')}
              className="w-full sm:w-auto px-10 py-5 bg-indigo-600 text-white text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all hover:translate-y-[-2px] active:translate-y-0 flex items-center justify-center space-x-2"
            >
              <UserIcon size={16} />
              <span>Consumer Login</span>
            </button>
            <Link to="/register?role=USER" className="flex items-center space-x-2 text-xs font-black uppercase tracking-widest text-[#1a2b3c] hover:text-indigo-600 transition-colors group">
              <span>Request Connection</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>

        {/* Bottom Decorative Performance Metrics */}
        <div className="absolute bottom-12 right-12 hidden lg:flex items-center space-x-12 bg-black/40 backdrop-blur-xl p-8 rounded-2xl border border-white/10">
            <div className="flex items-center space-x-4">
                <Activity size={32} className="text-green-400" />
                <div className="text-white">
                    <p className="text-xs font-black uppercase tracking-widest">Grid Status</p>
                    <p className="text-[10px] text-green-400 font-bold uppercase">Stable: 99.9% Uptime</p>
                </div>
            </div>
            <div className="flex items-center space-x-4 border-l border-white/10 pl-12">
                <Shield size={32} className="text-indigo-400" />
                <div className="text-white">
                    <p className="text-xs font-black uppercase tracking-widest">Security</p>
                    <p className="text-[10px] opacity-70">256-bit Encrypted</p>
                </div>
            </div>
        </div>
      </main>

      {/* Grid Features Section */}
      <section className="py-32 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-20">
            <h2 className="text-xs font-black text-indigo-600 uppercase tracking-widest mb-4">Resident Services</h2>
            <p className="text-4xl font-black text-[#1a2b3c] tracking-tight">Everything you need to manage your supply.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            <div className="space-y-6 group">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <BarChart3 size={28} />
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase italic">Instant Billing</h3>
              <p className="text-gray-500 text-sm leading-relaxed font-medium">Download invoices and pay securely online within seconds. No more waiting for paper bills or standing in queues.</p>
            </div>
            
            <div className="space-y-6 group">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <Shield size={28} />
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase italic">Outage Tracking</h3>
              <p className="text-gray-500 text-sm leading-relaxed font-medium">Real-time alerts on scheduled maintenance and power cuts in your area. Report faults with one click from your mobile.</p>
            </div>
            
            <div className="space-y-6 group">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-gray-100 flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <Activity size={28} />
              </div>
              <h3 className="text-xl font-black text-gray-900 uppercase italic">Usage Analytics</h3>
              <p className="text-gray-500 text-sm leading-relaxed font-medium">Visualize your monthly consumption patterns and find ways to save on energy costs with our smart dashboard tools.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Branding */}
      <footer className="py-12 bg-white border-t border-gray-100 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-gray-400 text-[10px] font-black uppercase tracking-widest">
          <div className="flex items-center space-x-2 mb-4 md:mb-0">
            <Zap size={14} className="text-indigo-600" />
            <span className="text-gray-900">VoltFlow Infrastructure © 2024</span>
          </div>
          <div className="flex space-x-8">
            <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Service Terms</a>
            <a href="#" className="hover:text-indigo-600 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
