import { useState } from 'react';
import { useStore } from '../store/useStore';

export default function PinScreen() {
  const { pin, setupPin, checkPin } = useStore();
  const isSetup = !pin;
  const [input, setInput] = useState('');
  const [confirm, setConfirm] = useState('');
  const [phase, setPhase] = useState('enter'); // enter | confirm
  const [error, setError] = useState(false);
  const [shake, setShake] = useState(false);

  const triggerError = () => {
    setError(true); setShake(true);
    setTimeout(() => { setInput(''); setError(false); setShake(false); }, 600);
  };

  const handleKey = (k) => {
    if (k === '⌫') { setInput(p => p.slice(0, -1)); return; }
    if (input.length >= 6) return;
    const next = input + k;
    setInput(next);

    if (next.length === 6) {
      setTimeout(() => {
        if (isSetup) {
          if (phase === 'enter') { setConfirm(next); setInput(''); setPhase('confirm'); }
          else {
            if (next === confirm) setupPin(next);
            else { setPhase('enter'); setConfirm(''); triggerError(); }
          }
        } else {
          if (!checkPin(next)) triggerError();
        }
      }, 120);
    }
  };

  const keys = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  return (
    <div className="pin-screen">
      <div className="pin-box fade-in">
        <div className="pin-logo">Luminous<span>Finance</span></div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>
            {isSetup ? (phase === 'enter' ? 'Buat PIN Baru' : 'Konfirmasi PIN') : 'Masukkan PIN'}
          </p>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {isSetup ? (phase === 'enter' ? 'Buat PIN 6 digit untuk mengamankan akun Anda' : 'Masukkan PIN yang sama untuk konfirmasi') : 'Masukkan PIN 6 digit Anda'}
          </p>
        </div>

        <div className="pin-dots">
          {[0,1,2,3,4,5].map(i => (
            <div key={i} className={`pin-dot ${input.length > i ? (error ? 'error' : 'filled') : ''}`} style={shake ? { animation: 'shake 0.4s ease' } : {}} />
          ))}
        </div>

        {error && !isSetup && (
          <p style={{ color: 'var(--red)', fontSize: 12 }}>PIN salah, coba lagi</p>
        )}
        {error && isSetup && (
          <p style={{ color: 'var(--red)', fontSize: 12 }}>PIN tidak cocok, mulai ulang</p>
        )}

        <div className="pin-numpad">
          {keys.map((k, i) => (
            k === '' ? <div key={i} /> :
            <button key={i} className={`pin-key ${k === '⌫' ? 'del' : ''}`} onClick={() => handleKey(k)}>{k}</button>
          ))}
        </div>

        <p style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
          🔒 Data tersimpan lokal & terenkripsi
        </p>
      </div>
    </div>
  );
}
