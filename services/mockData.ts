
import { User, Bill, Complaint, Work, BillStatus, ComplaintStatus, WorkStatus, WorkPriority, UserRole, Payment } from '../types';

const STORAGE_KEYS = {
  USERS: 'vf_users',
  BILLS: 'vf_bills',
  COMPLAINTS: 'vf_complaints',
  WORKS: 'vf_works',
  PAYMENTS: 'vf_payments'
};

const notifyUpdate = () => {
  window.dispatchEvent(new Event('storage'));
  window.dispatchEvent(new CustomEvent('voltflow_data_update'));
};

const initialUsers: User[] = [
  { id: '1', name: 'System Admin', username: 'admin', email: 'admin@voltflow.com', password: 'admin123', address: 'HQ', meterNo: 'ADMIN-001', role: UserRole.ADMIN, createdAt: new Date().toISOString(), isOnline: false },
  { id: '2', name: 'John Doe', username: 'johndoe', email: 'john@example.com', password: 'user123', address: '123 Power Lane', meterNo: 'MTR-88291', role: UserRole.USER, createdAt: new Date().toISOString(), isOnline: false },
  { id: '3', name: 'Jane Smith', username: 'janesmith', email: 'jane@example.com', password: 'user123', address: '456 Lightning Blvd', meterNo: 'MTR-99381', role: UserRole.USER, createdAt: new Date().toISOString(), isOnline: false },
  { id: '4', name: 'Robert Brown', username: 'robertb', email: 'robert@example.com', password: 'user123', address: '789 Voltage Ave', meterNo: 'MTR-10293', role: UserRole.USER, createdAt: new Date().toISOString(), isOnline: false },
  { id: '5', name: 'Emily Davis', username: 'emilyd', email: 'emily@example.com', password: 'user123', address: '101 Current St', meterNo: 'MTR-55443', role: UserRole.USER, createdAt: new Date().toISOString(), isOnline: false },
  { id: '6', name: 'Michael Wilson', username: 'michaelw', email: 'michael@example.com', password: 'user123', address: '202 Transformer Rd', meterNo: 'MTR-12345', role: UserRole.USER, createdAt: new Date().toISOString(), isOnline: false }
];

const initialBills: Bill[] = [
  { id: 'b1', userId: '2', month: 'July 2024', prevReading: 3800, currReading: 4050, units: 250, amount: 1875, status: BillStatus.PAID, dueDate: '2024-08-10' },
  { id: 'b2', userId: '2', month: 'August 2024', prevReading: 4050, currReading: 4320, units: 270, amount: 2025, status: BillStatus.PAID, dueDate: '2024-09-10' },
  { id: 'b3', userId: '2', month: 'September 2024', prevReading: 4320, currReading: 4500, units: 180, amount: 1350, status: BillStatus.PAID, dueDate: '2024-10-10' },
  { id: 'b4', userId: '2', month: 'October 2024', prevReading: 4500, currReading: 4750, units: 250, amount: 1875, status: BillStatus.PAID, dueDate: '2024-11-10' },
  { id: 'b5', userId: '2', month: 'November 2024', prevReading: 4750, currReading: 5100, units: 350, amount: 2625, status: BillStatus.UNPAID, dueDate: '2024-12-10' }
];

const initialPayments: Payment[] = [
  { id: 'p1', billId: 'b1', userId: '2', amount: 1875, date: '2024-08-05T10:00:00Z', mode: 'Credit Card' },
  { id: 'p2', billId: 'b2', userId: '2', amount: 2025, date: '2024-09-02T11:30:00Z', mode: 'UPI' },
  { id: 'p3', billId: 'b3', userId: '2', amount: 1350, date: '2024-10-08T09:15:00Z', mode: 'Debit Card' },
  { id: 'p4', billId: 'b4', userId: '2', amount: 1875, date: '2024-11-04T15:45:00Z', mode: 'Net Banking' }
];

const initialWorks: Work[] = [
  { id: 'w1', title: 'Main Grid Maintenance', description: 'Upgrading core relay systems.', priority: WorkPriority.HIGH, status: WorkStatus.IN_PROGRESS, createdDate: new Date().toISOString() },
  { id: 'w2', title: 'Smart Meter Installation', description: 'Replacing old mechanical meters.', priority: WorkPriority.MEDIUM, status: WorkStatus.NOT_STARTED, createdDate: new Date().toISOString() }
];

const initData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initialUsers));
  if (!localStorage.getItem(STORAGE_KEYS.BILLS)) localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(initialBills));
  if (!localStorage.getItem(STORAGE_KEYS.WORKS)) localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(initialWorks));
  if (!localStorage.getItem(STORAGE_KEYS.COMPLAINTS)) localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify([]));
  if (!localStorage.getItem(STORAGE_KEYS.PAYMENTS)) localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(initialPayments));
};

initData();

export const MockDB = {
  getUsers: (): User[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'),
  
  addUser: (user: User) => {
    const users = MockDB.getUsers();
    users.push({ ...user, isOnline: false });
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    if (user.role === UserRole.USER) {
      const months = ['July', 'August', 'September', 'October', 'November'];
      let currentReading = 1000;
      
      months.forEach((m, idx) => {
        const prev = currentReading;
        const units = 150 + Math.floor(Math.random() * 200);
        currentReading += units;
        const amount = units * 7.5;
        const isLast = idx === months.length - 1;
        
        const bill = MockDB.addBill({
          userId: user.id,
          month: `${m} 2024`,
          prevReading: prev,
          currReading: currentReading,
          units,
          amount,
          status: isLast ? BillStatus.UNPAID : BillStatus.PAID,
          dueDate: `2024-${String(idx + 8).padStart(2, '0')}-10`
        });

        if (!isLast) {
          const payments = MockDB.getPayments();
          payments.push({
            id: 'P_' + Math.random().toString(36).substr(2, 4).toUpperCase(),
            billId: bill.id,
            userId: user.id,
            amount: amount,
            date: `2024-${String(idx + 8).padStart(2, '0')}-05T12:00:00Z`,
            mode: 'Initial Seeding'
          });
          localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
        }
      });
    }
    notifyUpdate();
  },

  updateUserStatus: (userId: string, isOnline: boolean) => {
    const users = MockDB.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      users[idx].isOnline = isOnline;
      if (isOnline) {
        users[idx].lastLogin = new Date().toISOString();
      }
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      notifyUpdate();
    }
  },

  updateUser: (id: string, updates: Partial<User>) => {
    const users = MockDB.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
      const updatedUser = { ...users[idx], ...updates };
      users[idx] = updatedUser;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      notifyUpdate();
      return updatedUser;
    }
    return null;
  },

  getBills: (): Bill[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.BILLS) || '[]'),
  
  getUserBills: (userId: string): Bill[] => 
    JSON.parse(localStorage.getItem(STORAGE_KEYS.BILLS) || '[]').filter((b: Bill) => b.userId === userId),
  
  getComplaints: (): Complaint[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINTS) || '[]'),
  
  getUserComplaints: (userId: string): Complaint[] => 
    JSON.parse(localStorage.getItem(STORAGE_KEYS.COMPLAINTS) || '[]').filter((c: Complaint) => c.userId === userId),
  
  getWorks: (): Work[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.WORKS) || '[]'),

  getPayments: (): Payment[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.PAYMENTS) || '[]'),

  addBill: (bill: Omit<Bill, 'id'>) => {
    const bills = MockDB.getBills();
    const newBill = { ...bill, id: 'B' + Math.random().toString(36).substr(2, 6).toUpperCase() };
    bills.push(newBill);
    localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
    notifyUpdate();
    return newBill;
  },

  generateMassBills: (month: string, dueDate: string) => {
    const users = MockDB.getUsers().filter(u => u.role === UserRole.USER);
    const existingBills = MockDB.getBills();
    let count = 0;

    users.forEach(user => {
      const alreadyHasBill = existingBills.some(b => b.userId === user.id && b.month === month);
      
      if (!alreadyHasBill) {
        const userBills = existingBills.filter(b => b.userId === user.id);
        const lastReading = userBills.length > 0 
          ? Math.max(...userBills.map(b => b.currReading))
          : 1000;

        const currentReading = lastReading + Math.floor(Math.random() * 500) + 100;
        const units = currentReading - lastReading;
        const amount = units * 7.5;

        MockDB.addBill({
          userId: user.id,
          month,
          prevReading: lastReading,
          currReading: currentReading,
          units,
          amount,
          status: BillStatus.UNPAID,
          dueDate
        });
        count++;
      }
    });
    notifyUpdate();
    return count;
  },

  updateBill: (id: string, updates: Partial<Bill>) => {
    const bills = MockDB.getBills();
    const idx = bills.findIndex(b => b.id === id);
    if (idx !== -1) {
      bills[idx] = { ...bills[idx], ...updates };
      localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
      notifyUpdate();
    }
  },

  payBill: (billId: string, userId: string, mode: string = 'Online') => {
    const bills = MockDB.getBills();
    const index = bills.findIndex(b => b.id === billId);
    if (index !== -1) {
      bills[index].status = BillStatus.PAID;
      localStorage.setItem(STORAGE_KEYS.BILLS, JSON.stringify(bills));
      
      const payments = MockDB.getPayments();
      payments.push({
        id: 'P' + Math.random().toString(36).substr(2, 6).toUpperCase(),
        billId,
        userId,
        amount: bills[index].amount,
        date: new Date().toISOString(),
        mode
      });
      localStorage.setItem(STORAGE_KEYS.PAYMENTS, JSON.stringify(payments));
      notifyUpdate();
    }
  },

  addComplaint: (complaint: Omit<Complaint, 'id' | 'status' | 'date'>) => {
    const complaints = MockDB.getComplaints();
    const newComplaint: Complaint = {
      ...complaint,
      id: 'C' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      status: ComplaintStatus.PENDING,
      date: new Date().toISOString()
    };
    complaints.push(newComplaint);
    localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
    notifyUpdate();
    return newComplaint;
  },

  updateComplaint: (id: string, status: ComplaintStatus, notes?: string) => {
    const complaints = MockDB.getComplaints();
    const idx = complaints.findIndex(c => c.id === id);
    if (idx !== -1) {
      complaints[idx].status = status;
      if (notes) complaints[idx].notes = notes;
      localStorage.setItem(STORAGE_KEYS.COMPLAINTS, JSON.stringify(complaints));
      notifyUpdate();
    }
  },

  addWork: (work: Omit<Work, 'id' | 'createdDate'>) => {
    const works = MockDB.getWorks();
    const newWork: Work = {
      ...work,
      id: 'W' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      createdDate: new Date().toISOString()
    };
    works.push(newWork);
    localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(works));
    notifyUpdate();
    return newWork;
  },

  updateWork: (id: string, status: WorkStatus) => {
    const works = MockDB.getWorks();
    const idx = works.findIndex(w => w.id === id);
    if (idx !== -1) {
      works[idx].status = status;
      localStorage.setItem(STORAGE_KEYS.WORKS, JSON.stringify(works));
      notifyUpdate();
    }
  },

  deleteUser: (id: string) => {
    const users = MockDB.getUsers();
    const updated = users.filter(u => u.id !== id);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(updated));
    notifyUpdate();
  },

  changePassword: (userId: string, newPass: string) => {
    const users = MockDB.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx !== -1) {
      users[idx].password = newPass;
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      notifyUpdate();
    }
  }
};
