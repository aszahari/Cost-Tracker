import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, getCategoryEmoji } from '../store/useStore';

const CATEGORIES = ['Elektronik','Transportasi','Properti','Bisnis','Edukasi','Kesehatan','Tempat Tinggal','Lainnya'];
const TENOR_OPTIONS = [1, 3, 6, 9, 12, 18, 24, 36, 48, 60];

export default function TambahHutang() {
  const { addDebt } = useStore();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    name: '', lender: '', cicilan: '', dueDate: '', tenor: 12, category: 'Elektronik',
    customTenor: '',
  });
  const [useCustomTenor, setUseCustomTenor] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const tenor = useCustomTenor ? (parseInt(form.customTenor) || 0) : form.tenor;
  const cicilan = parseFloat(form.cicilan) || 0;
  const total = cicilan * tenor;

  const dueDate = form.dueDate ? new Date(form.dueDate) : null;
  const prediksiLunas = dueDate ? dueDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : '-';

  const handleSave = () => {
    if (!form.name || !form.cicilan || !form.dueDate || tenor <= 0) {
      alert('Mohon lengkapi semua field!'); return;
    }
    addDebt({
      name: form.name, lender: form.lender, category: form.category,
      emoji: getCategoryEmoji(form.category),
      total, remaining: total,
      startDate: today, dueDate: form.dueDate,
      monthlyPayment: cicilan, tenor, status: 'active',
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

          {/* Jumlah Cicilan per Bulan */}
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Jumlah Cicilan / Bulan</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)', fontSize: 13 }}>IDR</span>
              <input className="form-input" style={{ paddingLeft: 44 }} type="number" placeholder="0" value={form.cicilan} onChange={e => set('cicilan', e.target.value)} />
            </div>
          </div>

          {/* Tenor Selector */}
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Pilih Tenor (Bulan)</label>
            <div className="tenor-selector">
              {TENOR_OPTIONS.map(t => (
                <button
                  key={t}
                  type="button"
                  className={`tenor-chip ${!useCustomTenor && form.tenor === t ? 'active' : ''}`}
                  onClick={() => { setUseCustomTenor(false); set('tenor', t); }}
                >
                  {t} <span className="tenor-chip-unit">bln</span>
                </button>
              ))}
              <button
                type="button"
                className={`tenor-chip tenor-chip-custom ${useCustomTenor ? 'active' : ''}`}
                onClick={() => setUseCustomTenor(true)}
              >
                Custom
              </button>
            </div>
            {useCustomTenor && (
              <div style={{ marginTop: 10 }}>
                <input
                  className="form-input"
                  type="number"
                  placeholder="Masukkan jumlah bulan..."
                  min="1"
                  value={form.customTenor}
                  onChange={e => set('customTenor', e.target.value)}
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* Tanggal Jatuh Tempo */}
          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label">Tanggal Jatuh Tempo</label>
            <input className="form-input" type="date" value={form.dueDate} min={today} onChange={e => set('dueDate', e.target.value)} />
          </div>

          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Kategori</label>
            <select className="form-input" value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Kalkulasi Preview */}
          {cicilan > 0 && tenor > 0 && (
            <div className="calc-box" style={{ marginBottom: 24 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--accent-light)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                Preview Kalkulasi
              </div>
              <div className="calc-row"><span>Cicilan / bulan</span><span>Rp {cicilan.toLocaleString('id-ID')}</span></div>
              <div className="calc-row"><span>Tenor</span><span>{tenor} Bulan</span></div>
              <div className="calc-row" style={{ fontWeight: 700 }}>
                <span style={{ color: 'var(--accent-light)' }}>Total Hutang</span>
                <span style={{ color: 'var(--accent-light)', fontSize: 15 }}>Rp {total.toLocaleString('id-ID')}</span>
              </div>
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
