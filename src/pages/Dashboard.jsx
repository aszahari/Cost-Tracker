import { useNavigate } from 'react-router-dom';
import { useStore, fmt } from '../store/useStore';

const greeting = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat Pagi ☀️';
  if (h < 15) return 'Selamat Siang 🌤';
  if (h < 18) return 'Selamat Sore 🌅';
  return 'Selamat Malam 🌙';
};
const days = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

export default function Dashboard() {
  const { debts, userName } = useStore();
  const navigate = useNavigate();
  const today = new Date();

  const active = debts.filter(d => d.status === 'active');
  const overdue = debts.filter(d => d.status === 'overdue');
  const paid = debts.filter(d => d.status === 'paid');
  const totalRemaining = debts.reduce((s, d) => s + d.remaining, 0);

  const upcoming = [...active, ...overdue]
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 3);

  return (
    <div>
      <div className="topbar">
        <div>
          <p style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{greeting()}</p>
          <div className="topbar-title">Halo, {days[today.getDay()]}!</div>
        </div>
        <div className="topbar-right">
          <div className="icon-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
          </div>
          <div className="avatar">{(userName || 'U')[0].toUpperCase()}</div>
        </div>
      </div>

      <div className="page-container fade-in">
        {/* Hero card */}
        <div className="card card-accent" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <p style={{ fontSize: 11, opacity: 0.8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>Total Sisa Hutang</p>
              <p style={{ fontSize: 32, fontWeight: 800, marginTop: 6 }}>{fmt(totalRemaining)}</p>
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <span style={{ background: 'rgba(255,255,255,0.2)', padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600 }}>{active.length} AKTIF</span>
                <span style={{ background: 'rgba(255,255,255,0.15)', padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 600 }}>{paid.length} LUNAS</span>
              </div>
            </div>
            <div style={{ fontSize: 48, opacity: 0.3 }}>🏦</div>
          </div>
        </div>

        {/* Stats */}
        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label" style={{ color: 'var(--red)' }}>TERLAMBAT</div>
            <div className="stat-value" style={{ color: 'var(--red)' }}>{overdue.length}</div>
            <div className="stat-sub">hutang jatuh tempo</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">AKTIF</div>
            <div className="stat-value">{active.length}</div>
            <div className="stat-sub">cicilan berjalan</div>
          </div>
          <div className="stat-card">
            <div className="stat-label" style={{ color: 'var(--green)' }}>LUNAS</div>
            <div className="stat-value" style={{ color: 'var(--green)' }}>{paid.length}</div>
            <div className="stat-sub">selesai dibayar</div>
          </div>
        </div>

        {/* Upcoming */}
        <div className="section-header">
          <span className="section-title">🔔 Cicilan Terdekat</span>
          <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: 12 }} onClick={() => navigate('/hutang')}>Lihat Semua</button>
        </div>

        {upcoming.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>Belum ada cicilan hutang.</h3>
            <p>Mulai dengan menambah hutang baru untuk memantau penggeluaran dan kewajiban finansial Anda lebih baik!</p>
            <button className="btn btn-primary" onClick={() => navigate('/tambah')}>+ Tambah Hutang</button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {upcoming.map(d => {
              const pct = Math.round(((d.total - d.remaining) / d.total) * 100);
              return (
                <div key={d.id} className="card" style={{ cursor: 'pointer', transition: 'border-color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  onClick={() => navigate(`/hutang/${d.id}`)}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="debt-icon" style={{ background: 'var(--accent-soft)', fontSize: 18 }}>{d.emoji}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{d.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.lender}</div>
                      </div>
                    </div>
                    <span className={`badge badge-${d.status === 'overdue' ? 'overdue' : 'active'}`}>
                      {d.status === 'overdue' ? 'TERLAMBAT' : 'AKTIF'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Sisa</span>
                    <span style={{ fontWeight: 700 }}>{fmt(d.remaining)}</span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 6, textAlign: 'right' }}>{pct}% terlunasi</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
