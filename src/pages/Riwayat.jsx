import { useState } from 'react';
import { useStore, fmt, fmtDate } from '../store/useStore';

const statusLabel = { active: 'AKTIF', overdue: 'TERLAMBAT', paid: 'LUNAS' };
const statusClass = { active: 'badge-active', overdue: 'badge-overdue', paid: 'badge-paid' };

export default function Riwayat() {
  const { debts } = useStore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const PER_PAGE = 5;

  const filtered = debts.filter(d => {
    const s = (d.name + d.lender).toLowerCase().includes(search.toLowerCase());
    const f = filter === 'all' || d.status === filter;
    return s && f;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const terbayar = debts.reduce((s, d) => s + d.payments.reduce((ps, p) => ps + p.amount, 0), 0);
  const totalAktif = debts.filter(d => d.status !== 'paid').reduce((s, d) => s + d.remaining, 0);
  const totalAll = debts.reduce((s, d) => s + d.total, 0);
  const selesai = totalAll > 0 ? Math.round(((totalAll - totalAktif) / totalAll) * 100) : 0;

  return (
    <div>
      <div className="topbar">
        <div className="topbar-title">Riwayat Hutang</div>
        <div className="topbar-right">
          <div className="search-bar">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Cari transaksi..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="icon-btn"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></div>
        </div>
      </div>

      <div className="page-container fade-in">
        <div style={{ marginBottom: 24 }}>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Pantau Jejak Finansial</h2>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>Arsip lengkap transaksi hutang dan piutang Anda. Pastikan setiap kewajiban tercatat dengan presisi untuk menjaga integritas keuangan Anda.</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-bar" style={{ width: 260 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 15 }}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Nama Hutang atau Pemberi Pinj..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <div className="filter-pills">
            {[['all','Semua'],['active','Aktif'],['paid','Lunas'],['overdue','Terlambat']].map(([k, l]) => (
              <button key={k} className={`pill ${filter === k ? 'active' : ''}`} onClick={() => { setFilter(k); setPage(1); }}>{l}</button>
            ))}
          </div>
          <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 12, marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            30 Hari Terakhir
          </button>
        </div>

        {/* Table */}
        <div className="table-wrap" style={{ marginBottom: 16 }}>
          <table>
            <thead>
              <tr>
                <th>Detail Hutang</th>
                <th>Pemberi Pinjaman</th>
                <th>Jumlah (IDR)</th>
                <th>Tanggal</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={5} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>Tidak ada data ditemukan</td></tr>
              ) : paginated.map(d => (
                <tr key={d.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="debt-icon" style={{ background: 'var(--accent-soft)', width: 36, height: 36 }}>{d.emoji}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{d.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.category}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{d.lender}</td>
                  <td style={{ fontWeight: 700 }}>{fmt(d.total)}</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{fmtDate(d.startDate)}</td>
                  <td><span className={`badge ${statusClass[d.status]}`}>{statusLabel[d.status]}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Menampilkan {Math.min(paginated.length, PER_PAGE)} dari {filtered.length} entri riwayat</span>
          <div className="pagination">
            <button className="page-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</button>
            {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1).map(p => (
              <button key={p} className={`page-btn ${page === p ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button className="page-btn" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>›</button>
          </div>
        </div>

        {/* Summary */}
        <div className="stat-grid">
          <div className="stat-card">
            <div className="stat-label" style={{ color: 'var(--green)' }}>TERBAYAR BULAN INI</div>
            <div className="stat-value" style={{ color: 'var(--green)', fontSize: 20 }}>{fmt(terbayar)}</div>
            <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 4 }}>+12% dari bulan lalu</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">TOTAL AKTIF</div>
            <div className="stat-value" style={{ fontSize: 20 }}>{fmt(totalAktif)}</div>
            <div className="progress-bar" style={{ marginTop: 8 }}><div className="progress-fill" style={{ width: `${selesai}%` }} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-label">TINGKAT PENYELESAIAN</div>
            <div className="stat-value" style={{ fontSize: 28 }}>{selesai}%</div>
            <div style={{ fontSize: 11, color: 'var(--green)', marginTop: 4 }}>✓ Skor kredit meningkat</div>
          </div>
        </div>
      </div>
    </div>
  );
}
