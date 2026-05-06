import { create } from 'zustand';

const load = (key, def) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; }
};
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));

const SAMPLE_DEBTS = [
  {
    id: '1', name: 'KPR Rumah Melati', lender: 'Bank Central Indonesia',
    category: 'Properti', emoji: '🏠', total: 850000000, remaining: 64200000,
    startDate: '2022-01-15', dueDate: '2024-10-15', monthlyPayment: 1000000,
    tenor: 12, status: 'active', payments: [
      { id: 'p1', date: '2024-05-06', amount: 1000000, note: 'Cicilan ke-1' },
    ]
  },
  {
    id: '2', name: 'Kartu Kredit Platinum', lender: 'VisaFinance',
    category: 'Elektronik', emoji: '💳', total: 25000000, remaining: 12300000,
    startDate: '2023-08-01', dueDate: '2024-03-01', monthlyPayment: 2050000,
    tenor: 12, status: 'overdue', payments: []
  },
  {
    id: '3', name: 'Kredit Motor Matic', lender: 'Adira Finance',
    category: 'Transportasi', emoji: '🛵', total: 18000000, remaining: 0,
    startDate: '2022-03-01', dueDate: '2024-03-01', monthlyPayment: 1500000,
    tenor: 12, status: 'paid', payments: []
  },
  {
    id: '4', name: 'Cicilan Laptop ROG', lender: 'Adira Finance',
    category: 'Elektronik', emoji: '💻', total: 12500000, remaining: 0,
    startDate: '2023-10-12', dueDate: '2023-10-12', monthlyPayment: 1041666,
    tenor: 12, status: 'paid', payments: []
  },
  {
    id: '5', name: 'Sewa Apartemen', lender: 'Bpk. Sudirjo',
    category: 'Tempat Tinggal', emoji: '🏢', total: 4200000, remaining: 4200000,
    startDate: '2024-01-01', dueDate: '2024-01-01', monthlyPayment: 4200000,
    tenor: 1, status: 'overdue', payments: []
  },
  {
    id: '6', name: 'Kredit Motor NMAX', lender: 'BCA Finance',
    category: 'Transportasi', emoji: '🏍', total: 28000000, remaining: 18000000,
    startDate: '2023-11-15', dueDate: '2025-11-15', monthlyPayment: 1166666,
    tenor: 24, status: 'active', payments: []
  },
  {
    id: '7', name: 'Pinjaman Modal Usaha', lender: 'Modal Rakyat',
    category: 'Bisnis', emoji: '💼', total: 50000000, remaining: 0,
    startDate: '2023-08-20', dueDate: '2024-08-20', monthlyPayment: 4166666,
    tenor: 12, status: 'paid', payments: []
  },
  {
    id: '8', name: 'Biaya Sertifikasi Cloud', lender: 'Kartu Kredit BRI',
    category: 'Edukasi', emoji: '☁️', total: 3500000, remaining: 1750000,
    startDate: '2024-02-05', dueDate: '2025-02-05', monthlyPayment: 291666,
    tenor: 12, status: 'active', payments: []
  },
];

export const useStore = create((set, get) => ({
  // Auth
  pin: load('lf_pin', null),
  isUnlocked: false,
  userName: load('lf_userName', 'Pengguna'),
  userEmail: load('lf_userEmail', ''),

  setupPin: (pin) => {
    save('lf_pin', pin);
    set({ pin, isUnlocked: true });
  },
  checkPin: (input) => {
    const correct = get().pin === input;
    if (correct) set({ isUnlocked: true });
    return correct;
  },
  lock: () => set({ isUnlocked: false }),
  updateProfile: (name, email) => {
    save('lf_userName', name);
    save('lf_userEmail', email);
    set({ userName: name, userEmail: email });
  },

  // Debts
  debts: load('lf_debts', SAMPLE_DEBTS),

  addDebt: (debt) => {
    const newDebt = { ...debt, id: Date.now().toString(), payments: [] };
    const debts = [...get().debts, newDebt];
    save('lf_debts', debts);
    set({ debts });
  },
  deleteDebt: (id) => {
    const debts = get().debts.filter(d => d.id !== id);
    save('lf_debts', debts);
    set({ debts });
  },
  payInstallment: (debtId, amount) => {
    const debts = get().debts.map(d => {
      if (d.id !== debtId) return d;
      const remaining = Math.max(0, d.remaining - amount);
      const payment = { id: Date.now().toString(), date: new Date().toISOString().split('T')[0], amount };
      const status = remaining === 0 ? 'paid' : d.status;
      return { ...d, remaining, status, payments: [...d.payments, payment] };
    });
    save('lf_debts', debts);
    set({ debts });
  },

  // Settings
  currency: load('lf_currency', 'IDR'),
  notifications: load('lf_notif', { dueDate: true, monthly: false }),
  setCurrency: (c) => { save('lf_currency', c); set({ currency: c }); },
  setNotifications: (n) => { save('lf_notif', n); set({ notifications: n }); },
  deleteAccount: () => {
    localStorage.clear();
    set({ pin: null, isUnlocked: false, debts: [], userName: 'Pengguna', userEmail: '' });
  },
}));

export const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
export const fmtDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
export const getCategoryEmoji = (cat) => {
  const map = { 'Elektronik':'💻','Transportasi':'🛵','Properti':'🏠','Bisnis':'💼','Edukasi':'📚','Kesehatan':'🏥','Tempat Tinggal':'🏢','Lainnya':'📦' };
  return map[cat] || '📦';
};
