import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useStore } from './store/useStore';
import PinScreen from './components/PinScreen';
import Sidebar, { BottomNav } from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Hutang from './pages/Hutang';
import TambahHutang from './pages/TambahHutang';
import DetailHutang from './pages/DetailHutang';
import Riwayat from './pages/Riwayat';
import RekapBulanan from './pages/RekapBulanan';
import Pengaturan from './pages/Pengaturan';

export default function App() {
  const { isUnlocked } = useStore();

  if (!isUnlocked) return <PinScreen />;

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/hutang" element={<Hutang />} />
            <Route path="/hutang/:id" element={<DetailHutang />} />
            <Route path="/tambah" element={<TambahHutang />} />
            <Route path="/riwayat" element={<Riwayat />} />
            <Route path="/rekap" element={<RekapBulanan />} />
            <Route path="/pengaturan" element={<Pengaturan />} />
          </Routes>
        </div>
        <BottomNav />
      </div>
    </BrowserRouter>
  );
}
