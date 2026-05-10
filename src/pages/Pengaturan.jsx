import { useState } from 'react';
import { useStore } from '../store/useStore';

export default function Pengaturan() {
  const { userName, userEmail, updateProfile, currency, setCurrency, notifications, setNotifications, deleteAccount, userAvatar, updateAvatar, changePin } = useStore();
  const [name, setName] = useState(userName);
  const [email, setEmail] = useState(userEmail);
  const [pinCurrent, setPinCurrent] = useState('');
  const [pinNew, setPinNew] = useState('');

  const handleSaveProfile = () => {
    updateProfile(name, email);
    alert('Profil berhasil disimpan!');
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateAvatar(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleChangePin = () => {
    if (pinNew.length !== 6) {
      alert('PIN baru harus 6 digit');
      return;
    }
    const success = changePin(pinCurrent, pinNew);
    if (success) {
      alert('PIN berhasil diubah!');
      setPinCurrent('');
      setPinNew('');
    } else {
      alert('PIN saat ini salah!');
    }
  };

  const handleDelete = () => {
    if (window.confirm('Yakin hapus akun? Semua data akan dihapus permanen!')) {
      deleteAccount();
      window.location.reload();
    }
  };

  return (
    <div>
      <div className="topbar">
        <div className="topbar-title">Pengaturan</div>
        <div className="topbar-right">
          <div className="avatar">
            {userAvatar ? <img src={userAvatar} alt="avatar" style={{width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover'}} /> : (name || 'U')[0].toUpperCase()}
          </div>
        </div>
      </div>

      <div className="page-container fade-in" style={{ maxWidth: 800 }}>
        {/* Profil */}
        <div className="settings-section">
          <h3>👤 Profil Pengguna</h3>
          <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center' }}>
              <label className="avatar-upload" style={{ cursor: 'pointer', overflow: 'hidden' }}>
                <input type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                {userAvatar ? <img src={userAvatar} alt="avatar" style={{width: '100%', height: '100%', objectFit: 'cover'}} /> : (name || 'U')[0].toUpperCase()}
              </label>
              <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>Klik untuk ubah foto</p>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12, minWidth: 260 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Nama Lengkap</label>
                  <input className="form-input" placeholder="Nama Lengkap" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input className="form-input" placeholder="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>
              <button className="btn btn-ghost" style={{ alignSelf: 'flex-start', padding: '8px 20px', fontSize: 13 }} onClick={handleSaveProfile}>Simpan Perubahan</button>
            </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
          {/* Notifikasi */}
          <div className="settings-section" style={{ marginBottom: 0 }}>
            <h3>🔔 Notifikasi</h3>
            <div className="notif-row">
              <div className="notif-info">
                <h4>Peringatan Jatuh Tempo</h4>
                <p>Terima peringatan 3 hari sebelum jatuh tempo</p>
              </div>
              <label className="toggle">
                <input type="checkbox" checked={notifications.dueDate} onChange={e => setNotifications({ ...notifications, dueDate: e.target.checked })} />
                <span className="toggle-slider" />
              </label>
            </div>
            <div className="notif-row">
              <div className="notif-info">
                <h4>Laporan Bulanan</h4>
                <p>Ringkasan transaksi dikirim ke email</p>
              </div>
              <label className="toggle">
                <input type="checkbox" checked={notifications.monthly} onChange={e => setNotifications({ ...notifications, monthly: e.target.checked })} />
                <span className="toggle-slider" />
              </label>
            </div>
          </div>

          {/* Mata Uang */}
          <div className="settings-section" style={{ marginBottom: 0 }}>
            <h3>💱 Preferensi Mata Uang</h3>
            <p style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 14 }}>Pilih mata uang utama yang akan digunakan di seluruh dasbor.</p>
            <div className="currency-grid">
              {['IDR','USD','EUR','GBP'].map(c => (
                <button key={c} className={`currency-option ${currency === c ? 'active' : ''}`} onClick={() => setCurrency(c)}>
                  {c === 'IDR' ? '🇮🇩' : c === 'USD' ? '🇺🇸' : c === 'EUR' ? '🇪🇺' : '🇬🇧'} {c}
                  {currency === c && <span style={{ marginLeft: 6, fontSize: 12 }}>✓</span>}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Keamanan */}
        <div className="settings-section">
          <h3>🛡 Keamanan</h3>
          <div style={{ marginBottom: 12 }}>
            <label className="form-label" style={{ display: 'block', marginBottom: 8 }}>Ganti PIN</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input className="form-input" type="password" placeholder="PIN saat ini (6 digit)" maxLength={6} value={pinCurrent} onChange={e => setPinCurrent(e.target.value.replace(/\D/g, ''))} />
              <input className="form-input" type="password" placeholder="PIN baru (6 digit)" maxLength={6} value={pinNew} onChange={e => setPinNew(e.target.value.replace(/\D/g, ''))} />
            </div>
          </div>
          <button className="btn btn-ghost" style={{ fontSize: 13, padding: '8px 16px', color: 'var(--accent-light)', borderColor: 'var(--border-accent)' }} onClick={handleChangePin}>
            Update PIN
          </button>
        </div>

        {/* Danger Zone */}
        <div className="settings-section" style={{ border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h3 style={{ color: 'var(--red)', marginBottom: 4 }}>⚠️ Zona Berbahaya</h3>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Menghapus akun akan menghapus seluruh data hutang Anda secara permanen.</p>
            </div>
            <button className="btn btn-danger" onClick={handleDelete}>Hapus Akun</button>
          </div>
        </div>

        <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 24 }}>
          © 2024 Luminous Finance. Semua hak dilindungi undang-undang.
        </p>
      </div>
    </div>
  );
}
