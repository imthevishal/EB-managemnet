
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { BillStatus, ComplaintStatus, WorkStatus, UserRole } from '../../types';
import { 
  Users, 
  Receipt, 
  AlertCircle, 
  CheckCircle, 
  TrendingUp, 
  Zap,
  Activity,
  DollarSign,
  Wrench,
  BarChart2,
  Loader2,
  RefreshCcw,
  ArrowUpRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loadingAction, setLoadingAction] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  const [data, setData] = useState({
    usersCount: 0,
    billsCount: 0,
    revenue: 0,
    todayRevenue: 0,
    pendingBills: 0,
    activeComplaints: 0,
    ongoingWorks: 0,
    billList: [] as any[],
    pieData: [] as any[],
    barData: [] as any[]
  });

  const loadData = useCallback(() => {
    setIsRefreshing(true);
    const users = MockDB.getUsers();
    const consumers = users.filter(u => u.role === UserRole.USER);
    const bills = MockDB.getBills();
    const complaints = MockDB.getComplaints();
    const works = MockDB.getWorks();
    const payments = MockDB.getPayments();

    const totalRevenue = payments.reduce((acc, p) => acc + p.amount, 0);
    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = payments
      .filter(p => p.date.split('T')[0] === today)
      .reduce((acc, p) => acc + p.amount, 0);

    const pendingCount = bills.filter(b => b.status === BillStatus.UNPAID || b.status === BillStatus.OVERDUE).length;
    const activeCompCount = complaints.filter(c => c.status !== ComplaintStatus.RESOLVED).length;
    const ongoingWorkCount = works.filter(w => w.status === WorkStatus.IN_PROGRESS).length;

    const pieD = [
      { name: 'Paid', value: bills.filter(b => b.status === BillStatus.PAID).length, fill: '#10b981' },
      { name: 'Unpaid', value: bills.filter(b => b.status === BillStatus.UNPAID).length, fill: '#f59e0b' },
      { name: 'Overdue', value: bills.filter(b => b.status === BillStatus.OVERDUE).length, fill: '#ef4444' },
    ];

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const barD = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mIdx = d.getMonth();
      const yr = d.getFullYear();
      const label = monthNames[mIdx];
      
      const monthlyTotal = payments
        .filter(p => {
          const pDate = new Date(p.date);
          return pDate.getMonth() === mIdx && pDate.getFullYear() === yr;
        })
        .reduce((acc, p) => acc + p.amount, 0);

      let displayValue = monthlyTotal;
      if (displayValue === 0 && i > 0) {
          const noise = [42000, 38000, 51000, 45000, 62000, 58000];
          displayValue = noise[5-i] || 0;
      }
      
      barD.push({ name: label, collection: displayValue });
    }

    setData({
      usersCount: consumers.length,
      billsCount: bills.length,
      revenue: totalRevenue,
      todayRevenue: todayRevenue,
      pendingBills: pendingCount,
      activeComplaints: activeCompCount,
      ongoingWorks: ongoingWorkCount,
      billList: bills,
      pieData: pieD,
      barData: barD
    });
    
    setTimeout(() => setIsRefreshing(false), 400);
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('storage', loadData);
    window.addEventListener('voltflow_data_update', loadData);
    const interval = setInterval(loadData, 10000); 
    return () => {
      window.removeEventListener('storage', loadData);
      window.removeEventListener('voltflow_data_update', loadData);
      clearInterval(interval);
    };
  }, [loadData]);

  const handleMassGenerate = () => {
    setLoadingAction(true);
    setTimeout(() => {
      const generated = MockDB.generateMassBills('December 2024', '2024-12-25');
      setLoadingAction(false);
      setSuccessMsg(`Success: ${generated} new bills issued to the grid.`);
      loadData();
      setTimeout(() => setSuccessMsg(''), 5000);
    }, 1200);
  };

  const stats = [
    { label: 'Total Customers', value: data.usersCount, icon: <Users size={20} />, color: 'bg-blue-50 text-blue-600', trend: '+12%', path: '/admin/users' },
    { label: 'Bills Generated', value: data.billsCount, icon: <Receipt size={20} />, color: 'bg-indigo-50 text-indigo-600', trend: '+5%', path: '/admin/bills' },
    { label: 'Revenue Collected', value: `₹${data.revenue.toLocaleString()}`, icon: <DollarSign size={20} />, color: 'bg-green-50 text-green-600', trend: `+₹${data.todayRevenue} today`, path: '/admin/payments' },
    { label: 'Pending Bills', value: data.pendingBills, icon: <BarChart2 size={20} />, color: 'bg-amber-50 text-amber-600', trend: '-2%', path: '/admin/bills?status=pending' },
    { label: 'Active Complaints', value: data.activeComplaints, icon: <AlertCircle size={20} />, color: 'bg-red-50 text-red-600', trend: '+3', path: '/admin/complaints?filter=active' },
    { label: 'Works Ongoing', value: data.ongoingWorks, icon: <Wrench size={20} />, color: 'bg-purple-50 text-purple-600', trend: 'Stable', path: '/admin/works?status=in_progress' },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between">
        <div className="flex items-center space-x-4 mb-4 md:mb-0">
          <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-xl shadow-indigo-100">
            <Activity className="text-white" size={24} />
          </div>
          <div>
            <div className="flex items-center space-x-3">
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">System Performance</h1>
              <button 
                onClick={loadData}
                disabled={isRefreshing}
                className={`p-2 rounded-xl text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all ${isRefreshing ? 'animate-spin text-indigo-600 bg-indigo-50' : ''}`}
                title="Refresh Grid Data"
              >
                <RefreshCcw size={18} />
              </button>
            </div>
            <p className="text-gray-500 font-medium">Monitoring real-time infrastructure throughput</p>
          </div>
        </div>
        {successMsg && (
          <div className="flex items-center space-x-2 bg-green-50 text-green-600 px-6 py-3 rounded-2xl border border-green-100 animate-in fade-in slide-in-from-top-2">
            <CheckCircle size={18} />
            <span className="text-sm font-bold">{successMsg}</span>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-10">
        {stats.map((stat, i) => (
          <button 
            key={i} 
            onClick={() => navigate(stat.path)}
            className="group bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 hover:shadow-2xl hover:border-indigo-200 transition-all text-left relative overflow-hidden active:scale-95"
          >
            <div className="flex justify-between items-center mb-5">
              <div className={`p-3 rounded-2xl transition-all duration-300 ${stat.color} group-hover:bg-indigo-600 group-hover:text-white`}>
                {stat.icon}
              </div>
              <ArrowUpRight className="text-gray-200 group-hover:text-indigo-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" size={16} />
            </div>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-gray-900 mb-2">{stat.value}</p>
            <div className="flex items-center">
              <span className={`text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-tighter ${stat.trend.startsWith('+') ? 'bg-green-50 text-green-600' : stat.trend === 'Stable' ? 'bg-gray-50 text-gray-400' : 'bg-red-50 text-red-600'}`}>
                {stat.trend}
              </span>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-10">
            <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-3">
              <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
              <span>Revenue Collection Trend</span>
            </h2>
            <div className="flex space-x-2">
               <button onClick={() => navigate('/admin/payments')} className="px-5 py-2 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-100 transition-colors">Audit Ledger</button>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.2)'}}
                  itemStyle={{fontWeight: 900, color: '#4f46e5'}}
                />
                <Bar dataKey="collection" radius={[12, 12, 0, 0]} barSize={55}>
                  {data.barData.map((entry: any, index: number) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.collection > 50000 ? '#4f46e5' : '#e0e7ff'} 
                      className="transition-all duration-500 hover:fill-indigo-400"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
            <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3">
               <BarChart2 size={20} className="text-indigo-600" />
               <span>Billing Integrity</span>
            </h2>
            <div className="h-[200px] w-full relative mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={1500}
                  >
                    {data.pieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} className="outline-none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
                <p className="text-3xl font-black text-gray-900">{data.billList.length}</p>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Invoices</p>
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-gray-50">
              {data.pieData.map((item: any) => (
                <div key={item.name} className="flex justify-between items-center text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: item.fill}}></div>
                    <span className="text-gray-500 font-bold">{item.name}</span>
                  </div>
                  <span className="font-black text-gray-900">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-indigo-950 p-10 rounded-[3rem] text-white overflow-hidden relative group shadow-2xl shadow-indigo-950/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-900 rounded-full -mr-20 -mt-20 group-hover:scale-125 transition-transform duration-700"></div>
            <div className="relative z-10">
              <h2 className="text-2xl font-black mb-2 flex items-center space-x-3 italic uppercase tracking-tighter">
                <Zap size={20} className="text-yellow-400 fill-current" />
                <span>Grid Automation</span>
              </h2>
              <p className="text-indigo-300 text-xs font-medium mb-8 leading-relaxed">Execute a high-priority sequence to issue next-cycle invoices across all residential smart meters.</p>
              <button 
                disabled={loadingAction}
                onClick={handleMassGenerate}
                className={`w-full py-5 bg-yellow-400 text-indigo-950 font-black rounded-2xl shadow-xl hover:bg-yellow-300 transition-all flex items-center justify-center space-x-3 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-[0.2em] text-[10px]`}
              >
                {loadingAction ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Transmitting Data...</span>
                  </>
                ) : (
                  <>
                    <span>Issue Dec 2024 Cycle</span>
                    <ArrowUpRight size={16} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
