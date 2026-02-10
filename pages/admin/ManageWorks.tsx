
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { MockDB } from '../../services/mockData';
import { Work, WorkStatus, WorkPriority } from '../../types';
import { Plus, Wrench, Clock, CheckCircle, MoreHorizontal, ArrowLeft } from 'lucide-react';

const ManageWorks: React.FC = () => {
  const [works, setWorks] = useState<Work[]>(MockDB.getWorks());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<WorkPriority>(WorkPriority.MEDIUM);

  const loadData = useCallback(() => {
    setWorks(MockDB.getWorks());
  }, []);

  useEffect(() => {
    loadData();
    window.addEventListener('voltflow_data_update', loadData);
    return () => window.removeEventListener('voltflow_data_update', loadData);
  }, [loadData]);

  const handleAddWork = (e: React.FormEvent) => {
    e.preventDefault();
    const newWork = MockDB.addWork({ title, description, priority, status: WorkStatus.NOT_STARTED });
    setIsModalOpen(false);
    setTitle('');
    setDescription('');
    setPriority(WorkPriority.MEDIUM);
    loadData();
  };

  const updateStatus = (id: string, status: WorkStatus) => {
    MockDB.updateWork(id, status);
    loadData();
  };

  const getPriorityColor = (p: WorkPriority) => {
    switch(p) {
      case WorkPriority.HIGH: return 'bg-red-50 text-red-600 border-red-100';
      case WorkPriority.MEDIUM: return 'bg-amber-50 text-amber-600 border-amber-100';
      case WorkPriority.LOW: return 'bg-blue-50 text-blue-600 border-blue-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Link to="/admin" className="inline-flex items-center space-x-2 text-indigo-600 font-black mb-6 hover:text-indigo-800 transition-colors uppercase tracking-widest text-[10px]">
        <ArrowLeft size={16} strokeWidth={3} />
        <span>Back to Admin Dashboard</span>
      </Link>

      <header className="flex flex-col md:flex-row md:items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <div className="bg-indigo-600 p-3 rounded-2xl shadow-lg">
            <Wrench className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Maintenance Pipeline</h1>
            <p className="text-gray-500 font-medium">Service operations and infrastructure tasks</p>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="mt-4 md:mt-0 bg-indigo-600 text-white font-black py-4 px-8 rounded-2xl shadow-xl hover:bg-indigo-700 flex items-center space-x-2 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={22} strokeWidth={3} />
          <span>New Deployment</span>
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {[WorkStatus.NOT_STARTED, WorkStatus.IN_PROGRESS, WorkStatus.COMPLETED].map(status => (
          <div key={status} className="bg-gray-50 p-6 rounded-[2.5rem] min-h-[600px] border border-gray-100">
            <div className="flex items-center justify-between mb-8 px-2">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${status === WorkStatus.IN_PROGRESS ? 'bg-indigo-500' : status === WorkStatus.COMPLETED ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span>{status.replace('_', ' ')}</span>
              </h2>
              <span className="bg-white px-3 py-1 rounded-xl text-[10px] font-black text-gray-400 border border-gray-50 shadow-sm">
                {works.filter(w => w.status === status).length}
              </span>
            </div>

            <div className="space-y-5">
              {works.filter(w => w.status === status).map(work => (
                <div key={work.id} className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-gray-100 hover:shadow-lg transition-all cursor-grab active:cursor-grabbing border-b-4 border-b-indigo-50 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-gray-800 leading-tight group-hover:text-indigo-600 transition-colors">{work.title}</h3>
                    <div className="relative">
                      <button className="text-gray-200 hover:text-gray-400 transition-colors">
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mb-6 line-clamp-2 leading-relaxed">{work.description}</p>
                  
                  <div className="flex items-center justify-between pt-5 border-t border-gray-50">
                    <div className={`px-2 py-0.5 rounded-lg text-[10px] font-black border ${getPriorityColor(work.priority)}`}>
                      {work.priority}
                    </div>
                    <div className="flex space-x-1">
                      {status !== WorkStatus.NOT_STARTED && (
                        <button onClick={() => updateStatus(work.id, WorkStatus.NOT_STARTED)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition-colors" title="Move to To-Do"><Clock size={16} /></button>
                      )}
                      {status !== WorkStatus.IN_PROGRESS && (
                        <button onClick={() => updateStatus(work.id, WorkStatus.IN_PROGRESS)} className="p-2 hover:bg-blue-50 rounded-xl text-blue-600 transition-colors" title="Start Deployment"><Wrench size={16} /></button>
                      )}
                      {status !== WorkStatus.COMPLETED && (
                        <button onClick={() => updateStatus(work.id, WorkStatus.COMPLETED)} className="p-2 hover:bg-green-50 rounded-xl text-green-600 transition-colors" title="Complete Deployment"><CheckCircle size={16} /></button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {works.filter(w => w.status === status).length === 0 && (
                <div className="text-center py-12 opacity-30">
                  <p className="text-[10px] font-black uppercase tracking-widest">No active tasks</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden p-10 animate-in fade-in zoom-in-95">
            <h2 className="text-3xl font-black text-gray-900 mb-8 flex items-center space-x-3">
              <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                <Wrench size={24} />
              </div>
              <span>Schedule Operation</span>
            </h2>
            
            <form onSubmit={handleAddWork} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Operation Title <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. Substation B Relay Calibration"
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all font-bold placeholder:text-gray-300"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Severity Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {[WorkPriority.LOW, WorkPriority.MEDIUM, WorkPriority.HIGH].map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`py-3 rounded-2xl font-black text-xs border transition-all ${priority === p ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-600/20' : 'bg-white text-gray-400 border-gray-100 hover:border-indigo-200'}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">
                  Technical Details <span className="text-red-500">*</span>
                </label>
                <textarea 
                  rows={4}
                  required
                  placeholder="Scope of work, required equipment, and estimated downtime..."
                  className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-gray-100 outline-none focus:ring-2 focus:ring-indigo-600 transition-all resize-none font-medium placeholder:text-gray-300"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>
              
              <div className="flex space-x-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-4 px-4 bg-gray-50 text-gray-400 font-black rounded-2xl hover:bg-gray-100 transition-colors"
                >
                  Discard
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-4 px-4 bg-indigo-600 text-white font-black rounded-2xl hover:bg-indigo-700 shadow-xl shadow-indigo-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  Confirm & Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageWorks;
