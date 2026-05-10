import { useState } from 'react';
import { useStore, fmt, fmtDate } from '../store/useStore';

export default function RekapBulanan() {
  const { debts, currency } = useStore();
  const today = new Date();
  const [expandedMonth, setExpandedMonth] = useState(null);
  
  const activeDebts = debts.filter(d => d.status === 'active' || d.status === 'overdue');
  
  const currentMonthIdxNow = today.getFullYear() * 12 + today.getMonth();
  const activeDebtsThisMonth = activeDebts.filter(debt => {
    const firstPayment = new Date(debt.dueDate || debt.startDate);
    const startMonthIdx = firstPayment.getFullYear() * 12 + firstPayment.getMonth();
    const endMonthIdx = startMonthIdx + debt.tenor;
    return currentMonthIdxNow >= startMonthIdx && currentMonthIdxNow < endMonthIdx;
  });

  const totalCicilanPerBulan = activeDebtsThisMonth.reduce((sum, d) => sum + d.monthlyPayment, 0);
  
  // Terbayar bulan ini
  const currentMonthStr = today.toISOString().slice(0, 7); // YYYY-MM
  const terbayarBulanIni = debts.reduce((sum, d) => {
    const paidThisMonth = d.payments.filter(p => p.date.startsWith(currentMonthStr)).reduce((s, p) => s + p.amount, 0);
    return sum + paidThisMonth;
  }, 0);
  
  const sisaBulanIni = Math.max(0, totalCicilanPerBulan - terbayarBulanIni);

  // Proyeksi 6 Bulan
  const projection = [];
  for (let i = 0; i < 6; i++) {
    const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
    const monthLabel = d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
    const currentMonthIdx = d.getFullYear() * 12 + d.getMonth();
    let totalForMonth = 0;
    const contributingDebts = [];
    
    activeDebts.forEach(debt => {
      const firstPayment = new Date(debt.dueDate || debt.startDate);
      const startMonthIdx = firstPayment.getFullYear() * 12 + firstPayment.getMonth();
      const endMonthIdx = startMonthIdx + debt.tenor;
      
      // if this month is within start and end
      if (currentMonthIdx >= startMonthIdx && currentMonthIdx < endMonthIdx) {
        totalForMonth += debt.monthlyPayment;
        
        // Calculate if this specific month's installment is paid
        const installmentNumber = currentMonthIdx - startMonthIdx + 1;
        const paidMonths = Math.floor((debt.total - debt.remaining) / debt.monthlyPayment);
        const isPaidThisMonth = installmentNumber <= paidMonths;
        
        contributingDebts.push({ ...debt, isPaidThisMonth });
      }
    });
    
    projection.push({ month: monthLabel, amount: totalForMonth, debts: contributingDebts });
  }

  const maxProjection = Math.max(...projection.map(p => p.amount), 1);

  return (
    <div>
      <div className="topbar">
        <div className="topbar-title">Rekap Bulanan</div>
      </div>

      <div className="page-container fade-in">
        <div className="card card-accent" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <p style={{ fontSize: 11, opacity: 0.8, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>TOTAL CICILAN / BULAN</p>
              <p style={{ fontSize: 32, fontWeight: 800, marginTop: 6 }}>{fmt(totalCicilanPerBulan, currency)}</p>
              <p style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>dari {activeDebtsThisMonth.length} hutang aktif bulan ini</p>
            </div>
            <div style={{ fontSize: 48, opacity: 0.3 }}>📊</div>
          </div>
        </div>

        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-label" style={{ color: 'var(--green)' }}>TERBAYAR BULAN INI</div>
            <div className="stat-value" style={{ color: 'var(--green)' }}>{fmt(terbayarBulanIni, currency)}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label" style={{ color: 'var(--yellow)' }}>SISA TAGIHAN</div>
            <div className="stat-value" style={{ color: 'var(--yellow)' }}>{fmt(sisaBulanIni, currency)}</div>
          </div>
        </div>



        <div className="section-header">
          <span className="section-title">Proyeksi 6 Bulan</span>
        </div>
        
        <div className="card">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {projection.map((p, i) => {
              const width = `${Math.max(2, (p.amount / maxProjection) * 100)}%`;
              const isExpanded = expandedMonth === i;
              return (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div 
                    style={{ display: 'flex', alignItems: 'center', gap: 16, cursor: p.debts.length > 0 ? 'pointer' : 'default' }}
                    onClick={() => p.debts.length > 0 && setExpandedMonth(isExpanded ? null : i)}
                  >
                    <div style={{ width: 60, fontSize: 12, color: 'var(--text-secondary)' }}>{p.month}</div>
                    <div style={{ flex: 1, height: 12, background: 'var(--bg-input)', borderRadius: 6, overflow: 'hidden' }}>
                      <div style={{ width, height: '100%', background: 'var(--accent)', borderRadius: 6, transition: 'width 0.5s ease' }} />
                    </div>
                    <div style={{ width: 100, textAlign: 'right', fontSize: 13, fontWeight: 600 }}>{fmt(p.amount, currency)}</div>
                    <div style={{ width: 20, textAlign: 'center', fontSize: 16, color: 'var(--text-muted)' }}>
                      {p.debts.length > 0 ? (isExpanded ? '▴' : '▾') : ''}
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div style={{ background: 'var(--bg)', padding: '12px 16px', borderRadius: 8, marginLeft: 76 }}>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        Rincian Tagihan {p.month}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {p.debts.map(d => (
                          <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span style={{ fontSize: 16 }}>{d.emoji}</span>
                              <span style={{ color: 'var(--text-primary)' }}>{d.name}</span>
                              {d.isPaidThisMonth ? (
                                <span style={{ fontSize: 9, color: 'var(--green)', fontWeight: 700, background: 'rgba(16, 185, 129, 0.1)', padding: '2px 6px', borderRadius: 4 }}>LUNAS</span>
                              ) : (
                                <span style={{ fontSize: 9, color: 'var(--text-muted)', fontWeight: 600, background: 'var(--bg-input)', padding: '2px 6px', borderRadius: 4 }}>BELUM</span>
                              )}
                            </div>
                            <span style={{ fontWeight: 600 }}>{fmt(d.monthlyPayment, currency)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
