
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bill, Work, BillStatus, WorkStatus } from '../../types';
import { MockDB } from '../../services/mockData';
import { 
  Zap, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  CheckCircle2,
  ArrowUpRight
} from 'lucide-react';
import { ResponsiveContainer, Tooltip, AreaChart, Area, XAxis, YAxis, CartesianGrid } from 'recharts';

interface UserDashboardProps {
  user: User;
}

const UserDashboard: React.FC<UserDashboardProps> = ({ user }) => {
  const navigate = useNavigate();
  const [data, setData] = useState({
    bills: MockDB.getUserBills(user.id),
    works: MockDB.getWorks()
  });

  const loadData = () => {
    setData({
      bills: MockDB.getUserBills(user.id),
      works: MockDB.getWorks()
    });
  };

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [user.id]);

  const sortedBills = useMemo(() => {
    return [...data.bills].sort((a, b) => {
      const dateA = new Date(a.dueDate).getTime();
      const dateB = new Date(b.dueDate).getTime();
      return dateB - dateA;
    });
  }, [data.bills]);

  const currentBill = sortedBills.find(b => b.status === BillStatus.UNPAID) || sortedBills[0];
  const lastPaidBill = sortedBills.find(b => b.status === BillStatus.PAID);
  
  const chartData = useMemo(() => {
    // Mapping of months for chronological sorting
    const monthMap: Record<string, number> = {
      'January': 1, 'February': 2, 'March': 3, 'April': 4, 'May': 5, 'June': 6,
      'July': 7, 'August': 8, 'September': 9, 'October': 10, 'November': 11, 'December': 12
    };

    return [...data.bills]
      .sort((a, b) => {
        const [monthA, yearA] = a.month.split(' ');
        const [monthB, yearB] = b.month.split(' ');
        const valA = parseInt(yearA) * 100 + monthMap[monthA];
        const valB = parseInt(yearB) * 100 + monthMap[monthB];
        return valA - valB;
      })
      .map(b => ({
        month: b.month.split(' ')[0],
        units: b.units,
        amount: b.amount
      }));
  }, [data.bills]);

  const userStats = [
    { label: 'Current Month Bill', value: `₹${currentBill?.amount || 0}`, icon: <Zap size={24} />, color: 'bg-indigo-50 text-indigo-600', status: currentBill?.status === BillStatus.UNPAID ? 'Pending' : 'Settled' },
    { label: 'Units Consumed', value: `${currentBill?.units || 0} kWh`, icon: <TrendingUp size={24} />, color: 'bg-blue-50 text-blue-600', status: 'Live Meter' },
    { label: 'Last Payment', value: lastPaidBill ? 'SUCCESS' : 'N/A', icon: <CheckCircle2 size={24} />, color: 'bg-green-50 text-green-600', status: lastPaidBill ? lastPaidBill.month : 'None' },
    { label: 'Settlement Due', value: currentBill?.dueDate || 'N/A', icon: <Clock size={24} />, color: 'bg-red-50 text-red-600', status: 'Deadline' },
  ];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between">
        <div>
            <h1 className="text-4xl font-black text-indigo-900 tracking-tighter italic uppercase">Welcome, {user.name}</h1>
            <p className="text-gray-500 font-medium">Consumer ID: <span className="font-mono text-indigo-600 font-bold">{user.meterNo}</span> • Grid Status: Online</p>
        </div>
        <div className="mt-4 md:mt-0 px-4 py-2 bg-green-50 border border-green-100 rounded-2xl flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-[10px] font-black text-green-600 uppercase tracking-widest">Active Connection</span>
        </div>
      </header>

      {/* Interactive Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {userStats.map((stat, i) => (
          <button 
            key={i}
            onClick={() => navigate('/bills')}
            className="group bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 transition-all hover:shadow-xl hover:border-indigo-200 text-left relative overflow-hidden active:scale-95"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-2xl transition-all duration-300 ${stat.color} group-hover:bg-indigo-600 group-hover:text-white`}>
                {stat.icon}
              </div>
              <div className="flex flex-col items-end">
                  <ArrowUpRight size={16} className="text-gray-200 group-hover:text-indigo-400 transition-colors mb-2" />
                  <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-lg border ${stat.status === 'Pending' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                    {stat.status}
                  </span>
              </div>
            </div>
            <p className="text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-gray-900">{stat.value}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3">
            <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
            <span>Consumption History (kWh)</span>
          </h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} />
                <Tooltip 
                  contentStyle={{borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)'}}
                  itemStyle={{ fontWeight: 'black', color: '#4f46e5' }}
                />
                <Area type="monotone" dataKey="units" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorUnits)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center space-x-3">
            <AlertCircle size={20} className="text-amber-500" />
            <span>Grid Bulletins</span>
          </h2>
          <div className="space-y-4">
            {data.works.length > 0 ? data.works.map(work => (
              <div key={work.id} className="p-6 border border-gray-50 rounded-[2rem] bg-gray-50/50 hover:bg-white hover:shadow-lg transition-all">
                <div className="flex items-start space-x-4">
                  <div className={`mt-1 p-3 rounded-2xl ${
                    work.status === WorkStatus.IN_PROGRESS ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'
                  }`}>
                    <AlertCircle size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{work.title}</h3>
                    <p className="text-xs text-gray-500 mb-3 leading-relaxed line-clamp-2">{work.description}</p>
                    <div className="inline-block px-3 py-1 bg-white border border-gray-100 rounded-xl text-[9px] font-black text-gray-500 uppercase tracking-widest">
                      {work.status.replace('_', ' ')}
                    </div>
                  </div>
                </div>
              </div>
            )) : (
              <div className="text-center py-20">
                <div className="text-indigo-100 mb-6">
                  <CheckCircle2 size={64} className="mx-auto" strokeWidth={1} />
                </div>
                <p className="text-gray-400 font-black uppercase tracking-widest text-[10px]">Optimal Network Flow</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
