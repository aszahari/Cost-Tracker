import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, getCategoryEmoji } from '../store/useStore';

const CATEGORIES = ['Elektronik','Transportasi','Properti','Bisnis','Edukasi','Kesehatan','Tempat Tinggal','Lainnya'];

export default function TambahHutang() {
  const { addDebt } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', lender: '', total: '', startDate: '', dueDate: '', category: 'Elektronik',
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const total = parseFloat(form.total) || 0;
  const start = form.startDate ? new Date(form.startDate) : null;
  const due = form.dueDate ? new Date(form.dueDate) : null;
  const tenorMonths = (start && due) ? Math.max(1, Math.round((due - start) / (1000 * 60 * 60 * 24 * 30))) : 0;
  const monthly = tenorMonths > 0 ? Math.ceil(total / tenorMonths) : 0;
  const prediksiLunas = due ? due.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '-';

  const handleSave = () => {
    if (!form.name || !form.total || !form.startDate || !form.dueDate) {
      alert('Mohon lengkapi semua field!'); return;
    }
    addDebt({
      name: form.name, lender: form.lender, category: form.category,
      emoji: getCategoryEmoji(form.category),
      total, remaining: total,
      startDate: form.startDate, dueDate: form.dueDate,
      monthlyPayment: monthly, tenor: tenorMonths, status: 'active',
    });
    navigate('/hutang');
  };

  return (
    <div>
      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="icon-btn" onClick={() => navigate(-1)}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div className="topbar-title">Tambah Hutang</div>
        </div>
        <div className="topbar-right">
          <div className="search-bar" style={{ width: 160 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Cari..." readOnly />
          </div>
        </div>
      </div>

      <div className="page-container fade-in" style={{ maxWidth: 680 }}>
        <div className="card">
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Detail Pinjaman Baru</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 24 }}>Lengkapi informasi di bawah untuk mencatat hutang Anda</p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div className="form-group">
              <label className="form-label">Nama Hutang</label>
              <input className="form-input" placeholder="Misal: Cicilan Laptop" value={form.name} onChange={e => set('name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Pemberi Pinjaman</label>
              <input className="form-input" placeholder="Misal: Bank BCA / Teman" value={form.lender} onChange={e => set('lender', e.target.value)} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Jumlah Hutang</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: 13 }}>IDR</span>
              <input className="form-input" style={{ paddingLeft: 44 }} type="number" placeholder="0" value={form.total} onChange={e => set('total', e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
            <div className="form-group">
              <label className="form-label">Tanggal Pinjam</label>
              <input className="form-input" type="date" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Tanggal Jatuh Tempo</label>
              <input className="form-input" type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Kategori</label>
            <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Kalkulasi */}
          {total > 0 && tenorMonths > 0 && (
            <div className="calc-box" style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-light)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Preview Kalkulasi
              </div>
              <div className="calc-row"><span>Cicilan / bulan</span><span>Rp {monthly.toLocaleString('id-ID')}</span></div>
              <div className="calc-row"><span>Total Hutang</span><span>Rp {total.toLocaleString('id-ID')}</span></div>
              <div className="calc-row"><span>Tenor</span><span>{tenorMonths} Bulan</span></div>
              <div className="calc-row"><span>Prediksi Lunas</span><span>{prediksiLunas}</span></div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-primary btn-full" onClick={handleSave}>Simpan</button>
            <button className="btn btn-ghost btn-full" onClick={() => navigate(-1)}>Batal</button>
          </div>
        </div>
      </div>
    </div>
  );
}
