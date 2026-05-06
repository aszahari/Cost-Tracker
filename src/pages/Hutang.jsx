import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, fmt, fmtDate } from '../store/useStore';

const statusLabel = { active: 'Aktif', overdue: 'Overdue', paid: 'Lunas' };
const statusClass = { active: 'badge-active', overdue: 'badge-overdue', paid: 'badge-paid' };

export default function Hutang() {
  const { debts } = useStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = debts.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(search.toLowerCase()) || d.lender.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || d.status === filter;
    return matchSearch && matchFilter;
  });

  const totalRemaining = debts.reduce((s, d) => s + d.remaining, 0);
  const activeCount = debts.filter(d => d.status === 'active').length + debts.filter(d => d.status === 'overdue').length;
  const paidCount = debts.filter(d => d.status === 'paid').length;

  return (
    <div>
      <div className="topbar">
        <div className="topbar-title">Hutang</div>
        <div className="topbar-right">
          <div className="search-bar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Cari hutang..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="icon-btn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></div>
        </div>
      </div>

      <div className="page-container fade-in">
        {/* Summary */}
        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card card-accent" style={{ background: 'linear-gradient(135deg, var(--accent) 0%, #5b21b6 100%)', border: 'none' }}>
            <div className="stat-label" style={{ color: 'rgba(255,255,255,0.7)' }}>TOTAL HUTANG</div>
            <div className="stat-value">{fmt(totalRemaining)}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>≈ +2% dari bulan lalu</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">KONTRAK AKTIF</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-light)" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              <span style={{ fontSize: 24, fontWeight: 800 }}>{activeCount}</span>
            </div>
            <div className="stat-sub">Cicilan Berjalan</div>
          </div>
          <div className="stat-card">
            <div className="stat-label" style={{ color: 'var(--green)' }}>LUNAS TAHUN INI</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--green)" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="16 12 12 8 8 12"/><line x1="12" y1="16" x2="12" y2="8"/></svg>
              <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--green)' }}>{paidCount}</span>
            </div>
            <div className="stat-sub">Kontrak Selesai</div>
          </div>
        </div>

        {/* Filter */}
        <div className="section-header" style={{ marginBottom: 12 }}>
          <span className="section-title">Daftar Rincian Hutang</span>
          <div className="filter-pills">
            {['all','active','overdue','paid'].map(f => (
              <button key={f} className={`pill ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                {f === 'all' ? 'Semua' : f === 'active' ? 'Aktif' : f === 'overdue' ? 'Terlambat' : 'Lunas'}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama Hutang</th>
                <th>Pemberi Pinjaman</th>
                <th>Total Pinjaman</th>
                <th>Sisa Saldo</th>
                <th>Jatuh Tempo</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Tidak ada hutang ditemukan</td></tr>
              ) : filtered.map(d => (
                <tr key={d.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/hutang/${d.id}`)}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="debt-icon" style={{ background: 'var(--accent-soft)' }}>{d.emoji}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{d.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.category}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{d.lender}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(d.total)}</td>
                  <td style={{ fontWeight: 700, color: d.status === 'overdue' ? 'var(--red)' : d.status === 'paid' ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                    {d.status === 'paid' ? <span style={{ color: 'var(--green)' }}>Rp 0</span> : fmt(d.remaining)}
                  </td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{fmtDate(d.dueDate)}</td>
                  <td><span className={`badge ${statusClass[d.status]}`}>{statusLabel[d.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <button className="fab" onClick={() => navigate('/tambah')}>+</button>
    </div>
  );
}
