
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { Complaint, ComplaintStatus, User } from '../../types';
import { MessageCircle, CheckCircle, Clock, Trash2, Edit3, ArrowLeft } from 'lucide-react';

const AdminComplaints: React.FC = () => {
  const location = useLocation();
  const [complaints, setComplaints] = useState<Complaint[]>(MockDB.getComplaints());
  const [users] = useState<User[]>(MockDB.getUsers());
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [responseNotes, setResponseNotes] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const loadData = useCallback(() => {
    setComplaints(MockDB.getComplaints());
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const filterParam = params.get('filter');
    if (filterParam === 'active') {
      setActiveFilter('active');
    }
  }, [location.search]);

  const filteredComplaints = useMemo(() => {
    if (activeFilter === 'active') {
      return complaints.filter(c => c.status !== ComplaintStatus.RESOLVED);
    }
    return complaints;
  }, [complaints, activeFilter]);

  const handleUpdate = (id: string, status: ComplaintStatus) => {
    MockDB.updateComplaint(id, status, responseNotes);
    loadData();
    setSelectedComplaint(null);
    setResponseNotes('');
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Complaints Desk</h1>
          <p className="text-gray-500">Respond to customer issues and service requests</p>
        </div>
        <div className="flex bg-gray-100 p-1.5 rounded-2xl space-x-1 mt-4 md:mt-0">
          <button 
            onClick={() => setActiveFilter('all')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeFilter === 'all' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            All Tickets
          </button>
          <button 
            onClick={() => setActiveFilter('active')}
            className={`px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeFilter === 'active' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            Active Only
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredComplaints.map(complaint => {
          const user = users.find(u => u.id === complaint.userId);
          return (
            <div key={complaint.id} className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col hover:shadow-lg transition-all animate-in fade-in duration-300">
              <div className="flex justify-between items-start mb-4">
                <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${
                  complaint.status === ComplaintStatus.PENDING ? 'bg-red-50 text-red-600' :
                  complaint.status === ComplaintStatus.IN_PROGRESS ? 'bg-blue-50 text-blue-600' :
                  'bg-green-50 text-green-600'
                }`}>
                  {complaint.status}
                </span>
                <span className="text-gray-400 text-xs">{new Date(complaint.date).toLocaleDateString()}</span>
              </div>

              <div className="mb-4">
                <p className="text-xs font-bold text-indigo-400 uppercase mb-1">Reported By</p>
                <p className="text-sm font-bold text-gray-800">{user?.name || 'Unknown'}</p>
                <p className="text-[10px] text-gray-400 font-mono">{user?.meterNo}</p>
              </div>

              <h3 className="text-lg font-bold text-gray-800 mb-2">{complaint.title}</h3>
              <p className="text-gray-500 text-sm mb-6 flex-1">{complaint.description}</p>

              {complaint.notes && (
                <div className="mb-6 p-3 bg-indigo-50/50 rounded-xl border border-indigo-100">
                  <p className="text-[10px] font-bold text-indigo-300 uppercase mb-1">Our Response</p>
                  <p className="text-xs text-indigo-900 italic font-medium">"{complaint.notes}"</p>
                </div>
              )}

              <div className="flex space-x-2">
                <button 
                  onClick={() => {
                    setSelectedComplaint(complaint);
                    setResponseNotes(complaint.notes || '');
                  }}
                  className="flex-1 py-2 bg-indigo-600 text-white font-bold rounded-xl text-sm hover:bg-indigo-700 transition-colors"
                >
                  Manage
                </button>
              </div>
            </div>
          );
        })}
        {filteredComplaints.length === 0 && (
          <div className="col-span-full py-24 text-center bg-gray-50 rounded-[3rem] border-2 border-dashed border-gray-200">
            <CheckCircle className="mx-auto text-gray-200 mb-4" size={48} />
            <p className="text-gray-400 font-black uppercase tracking-widest text-xs">No service requests matching this criteria</p>
          </div>
        )}
      </div>

      {selectedComplaint && (
        <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden p-8 animate-in fade-in zoom-in-95">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Update Ticket #{selectedComplaint.id.toUpperCase()}</h2>
            <p className="text-gray-500 mb-6 font-medium">{selectedComplaint.title}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                <div className="flex space-x-2">
                  {[ComplaintStatus.PENDING, ComplaintStatus.IN_PROGRESS, ComplaintStatus.RESOLVED].map(s => (
                    <button
                      key={s}
                      onClick={() => setSelectedComplaint({...selectedComplaint, status: s})}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                        selectedComplaint.status === s ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-gray-500 border-gray-100 hover:border-indigo-200'
                      }`}
                    >
                      {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Internal Notes / Response</label>
                <textarea
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-500 bg-gray-50 transition-all resize-none font-medium"
                  placeholder="e.g. Technician dispatched to site. Expected resolution within 2 hours."
                  value={responseNotes}
                  onChange={(e) => setResponseNotes(e.target.value)}
                ></textarea>
              </div>

              <div className="flex space-x-3 pt-4">
                <button 
                  onClick={() => setSelectedComplaint(null)}
                  className="flex-1 py-3 border border-gray-200 rounded-xl text-gray-600 font-bold hover:bg-gray-50"
                >
                  Discard
                </button>
                <button 
                  onClick={() => handleUpdate(selectedComplaint.id, selectedComplaint.status)}
                  className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20"
                >
                  Save & Resolve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComplaints;
