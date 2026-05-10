import { create } from 'zustand';

const load = (key, def) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; }
};
const save = (key, val) => localStorage.setItem(key, JSON.stringify(val));


export const useStore = create((set, get) => ({
  // Auth
  pin: load('lf_pin', null),
  isUnlocked: false,
  userName: load('lf_userName', 'Pengguna'),
  userEmail: load('lf_userEmail', ''),
  userAvatar: load('lf_userAvatar', null),

  setupPin: (pin) => {
    save('lf_pin', pin);
    set({ pin, isUnlocked: true });
  },
  checkPin: (input) => {
    const correct = get().pin === input;
    if (correct) set({ isUnlocked: true });
    return correct;
  },
  changePin: (oldPin, newPin) => {
    if (get().pin === oldPin) {
      save('lf_pin', newPin);
      set({ pin: newPin });
      return true;
    }
    return false;
  },
  lock: () => set({ isUnlocked: false }),
  updateProfile: (name, email) => {
    save('lf_userName', name);
    save('lf_userEmail', email);
    set({ userName: name, userEmail: email });
  },
  updateAvatar: (avatar) => {
    save('lf_userAvatar', avatar);
    set({ userAvatar: avatar });
  },

  // Debts
  debts: load('lf_debts', []),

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
  updateDebt: (id, updates) => {
    const debts = get().debts.map(d => d.id === id ? { ...d, ...updates, emoji: updates.category ? getCategoryEmoji(updates.category) : d.emoji } : d);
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
    set({ pin: null, isUnlocked: false, debts: [], userName: 'Pengguna', userEmail: '', userAvatar: null });
  },
}));

export const fmt = (n, currency = 'IDR') => {
  const configs = {
    IDR: { locale: 'id-ID', currency: 'IDR' },
    USD: { locale: 'en-US', currency: 'USD' },
    EUR: { locale: 'de-DE', currency: 'EUR' },
    GBP: { locale: 'en-GB', currency: 'GBP' },
  };
  const cfg = configs[currency] || configs.IDR;
  return new Intl.NumberFormat(cfg.locale, { 
    style: 'currency', currency: cfg.currency, maximumFractionDigits: 0 
  }).format(n);
};
export const fmtDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
export const getCategoryEmoji = (cat) => {
  const map = { 'Elektronik':'💻','Transportasi':'🛵','Properti':'🏠','Bisnis':'💼','Edukasi':'📚','Kesehatan':'🏥','Tempat Tinggal':'🏢','Lainnya':'📦' };
  return map[cat] || '📦';
};
