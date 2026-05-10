import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, fmt, fmtDate } from '../store/useStore';

const statusCls = { overdue: 'badge-overdue', waiting: 'badge-waiting', soon: 'badge-soon' };

function ConfirmModal({ title, message, confirmLabel, confirmColor, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 999, padding: 20
    }}>
      <div className="card" style={{ maxWidth: 380, width: '100%', padding: 28, animation: 'fadeIn 0.2s ease' }}>
        <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 10 }}>{title}</h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost btn-full" onClick={onCancel}>Batal</button>
          <button className="btn btn-full" style={{ background: confirmColor || 'var(--accent)', color: '#fff' }} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DetailHutang() {
  const { id } = useParams();
  const { debts, deleteDebt, payInstallment, currency } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState('jadwal');
  const [modal, setModal] = useState(null); // null | 'delete' | 'pay'

  const debt = debts.find(d => d.id === id);
  if (!debt) return <div className="page-container" style={{ padding: 40, color: 'var(--text-secondary)' }}>Hutang tidak ditemukan.</div>;

  const pct = Math.round(((debt.total - debt.remaining) / debt.total) * 100);
  const paidMonths = debt.payments.length;

  const handleDelete = () => {
    deleteDebt(id);
    navigate('/hutang');
  };

  const handlePay = () => {
    payInstallment(id, debt.monthlyPayment);
    setModal(null);
  };

  const schedule = Array.from({ length: debt.tenor }, (_, i) => {
    const date = new Date(debt.startDate);
    date.setMonth(date.getMonth() + i + 1);
    const isPaid = i < paidMonths;
    const isOverdue = !isPaid && debt.status === 'overdue' && i === paidMonths;
    const isSoon = !isPaid && i === paidMonths && debt.status !== 'overdue';
    const locked = !isPaid && i > paidMonths + 1;
    const statusKey = locked ? 'locked' : isPaid ? 'paid' : isOverdue ? 'overdue' : isSoon ? 'soon' : 'waiting';
    return { num: i + 1, date, amount: debt.monthlyPayment, statusKey, isPaid, locked };
  });

  return (
    <div>
      {modal === 'delete' && (
        <ConfirmModal
          title={`Hapus "${debt.name}"?`}
          message="Semua data cicilan dan riwayat pembayaran hutang ini akan dihapus permanen dan tidak bisa dikembalikan."
          confirmLabel="Ya, Hapus"
          confirmColor="var(--red)"
          onConfirm={handleDelete}
          onCancel={() => setModal(null)}
        />
      )}
      {modal === 'pay' && (
        <ConfirmModal
          title="Konfirmasi Pembayaran"
          message={`Bayar cicilan sebesar ${fmt(debt.monthlyPayment, currency)} untuk hutang "${debt.name}"?`}
          confirmLabel="Ya, Bayar Sekarang"
          confirmColor="var(--accent)"
          onConfirm={handlePay}
          onCancel={() => setModal(null)}
        />
      )}

      <div className="topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="icon-btn" onClick={() => navigate('/hutang')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div className="topbar-title">{debt.name}</div>
        </div>
        <div className="topbar-right">
          <button
            className="icon-btn"
            onClick={() => setModal('delete')}
            style={{ color: 'var(--red)', borderColor: 'rgba(239,68,68,0.25)' }}
            title="Hapus Hutang"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14H6L5 6"/>
              <path d="M10 11v6"/>
              <path d="M14 11v6"/>
              <path d="M9 6V4h6v2"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="page-container fade-in">
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>SISA HUTANG</div>
              <div style={{ fontSize: 36, fontWeight: 800, color: debt.status === 'overdue' ? 'var(--red)' : 'var(--text-primary)' }}>
                {fmt(debt.remaining, currency)}
              </div>
              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}>
                  <span>Progres Pelunasan</span><span>{pct}%</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { icon: '📅', label: 'TENOR', value: `${debt.tenor} Bln` },
                { icon: '💳', label: 'PER BULAN', value: fmt(debt.monthlyPayment, currency) },
                { icon: '⏳', label: 'SISA', value: `${Math.max(0, debt.tenor - paidMonths)} Bln` },
              ].map(info => (
                <div key={info.label} className="card" style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, minWidth: 160 }}>
                  <span style={{ fontSize: 20 }}>{info.icon}</span>
                  <div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>{info.label}</div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>{info.value}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="tabs">
          <div className={`tab ${tab === 'jadwal' ? 'active' : ''}`} onClick={() => setTab('jadwal')}>Jadwal Cicilan</div>
          <div className={`tab ${tab === 'riwayat' ? 'active' : ''}`} onClick={() => setTab('riwayat')}>Riwayat Bayar</div>
        </div>

        {tab === 'jadwal' && (
          <div className="cicilan-grid">
            {schedule.map(c => (
              <div key={c.num} className={`cicilan-card ${c.locked ? 'locked' : ''} ${c.statusKey === 'overdue' ? 'overdue' : ''} ${c.statusKey === 'soon' ? 'soon' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)' }}>
                    {c.locked ? '🔒' : '📅'} Cicilan ke-{c.num}
                  </span>
                  {!c.locked && !c.isPaid && (
                    <span className={`badge ${statusCls[c.statusKey] || 'badge-waiting'}`} style={{ fontSize: 10 }}>
                      {c.statusKey === 'overdue' ? 'TERTUNGGAK' : c.statusKey === 'soon' ? 'SEGERA' : 'MENUNGGU'}
                    </span>
                  )}
                  {c.isPaid && <span className="badge badge-active" style={{ fontSize: 10 }}>LUNAS</span>}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                  Jatuh tempo {c.date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                </div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{fmt(c.amount, currency)}</div>
                {!c.locked && !c.isPaid && (debt.status === 'active' || debt.status === 'overdue') && (
                  <button
                    className={`btn btn-full ${c.statusKey === 'overdue' || c.statusKey === 'soon' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '8px', fontSize: 12 }}
                    onClick={() => setModal('pay')}
                  >
                    {c.statusKey === 'overdue' ? 'Bayar Sekarang ›' : 'Bayar'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'riwayat' && (
          <div>
            {debt.payments.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">📭</div><h3>Belum ada pembayaran</h3></div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {debt.payments.map((p, i) => (
                  <div key={p.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <span style={{ fontSize: 20 }}>✅</span>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>Cicilan ke-{i + 1}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{fmtDate(p.date)}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--green)' }}>+{fmt(p.amount, currency)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
