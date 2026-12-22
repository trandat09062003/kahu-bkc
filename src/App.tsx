import { useState } from 'react';
import { Brain, Code2, Cpu, Factory, HeartHandshake, Package, Server } from 'lucide-react';
import { AdSlot } from './components/AdSlot';
import { EdgeAiStudio } from './components/EdgeAiStudio';
import { FirmwareStudio } from './components/FirmwareStudio';
import { HardwareStudio } from './components/HardwareStudio';
import { LibraryVault } from './components/LibraryVault';
import { LegalFooter } from './components/LegalFooter';
import { MomoModal } from './components/MomoModal';
import { MonetizationDeployHub } from './components/MonetizationDeployHub';
import { SuppliersAndPcbGuide } from './components/SuppliersAndPcbGuide';
import { MONETIZATION_CONFIG } from './config/monetization';
import { GITHUB_EDGE_AI_MODELS, GITHUB_PCB_PROJECTS, STARTER_COMPONENTS } from './data/componentLibrary';

type MainTab = 'library' | 'pcbshops' | 'hardware' | 'firmware' | 'edgeai' | 'deploy';

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('library');
  const [momoOpen, setMomoOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-logo" title="BK-Component · KAHU.com">
              BKC
            </div>
            <div>
              <div className="brand-title">
                BK-Component
                <span className="brand-domain">KAHU.com</span>
              </div>
              <div className="brand-sub">Kho Thư Viện Phần Cứng · Firmware · AI Biên</div>
            </div>
          </div>

          <nav className="nav-tabs" aria-label="Công cụ chính">
            <button className={`nav-tab ${activeTab === 'library' ? 'active' : ''}`} onClick={() => setActiveTab('library')}>
              <Package size={15} /> Kho Linh Kiện
            </button>
            <button className={`nav-tab ${activeTab === 'pcbshops' ? 'active' : ''}`} onClick={() => setActiveTab('pcbshops')}>
              <Factory size={15} /> Xưởng PCB &amp; Shop
            </button>
            <button className={`nav-tab ${activeTab === 'hardware' ? 'active' : ''}`} onClick={() => setActiveTab('hardware')}>
              <Cpu size={15} /> Phần cứng
            </button>
            <button className={`nav-tab ${activeTab === 'firmware' ? 'active' : ''}`} onClick={() => setActiveTab('firmware')}>
              <Code2 size={15} /> Firmware
            </button>
            <button className={`nav-tab ${activeTab === 'edgeai' ? 'active' : ''}`} onClick={() => setActiveTab('edgeai')}>
              <Brain size={15} /> AI Biên
            </button>
            <button className={`nav-tab ${activeTab === 'deploy' ? 'active' : ''}`} onClick={() => setActiveTab('deploy')}>
              <Server size={15} /> Server Free
            </button>
          </nav>

          <div className="topbar-actions">
            <button className="btn btn-momo" onClick={() => setMomoOpen(true)}>
              <HeartHandshake size={16} />
              Ủng hộ / Thuê (MoMo)
            </button>
          </div>
        </div>
      </header>

      <div className="hero-strip">
        <div className="hero-banner">
          <div>
            <div style={{ fontSize: '0.78rem', color: '#38bdf8', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              KAHU.com · BK-Component (BKC) Platform
            </div>
            <div style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: 2 }}>
              Trung tâm Thư viện Linh kiện EDA, Mô hình 3D STEP, Thiết kế Mạch &amp; AI Biên Miễn Phí
            </div>
          </div>

          <div className="hero-kpis">
            <div className="hero-kpi" onClick={() => setActiveTab('library')} style={{ cursor: 'pointer' }}>
              <div style={{ fontSize: '0.68rem', color: '#94a5c2', textTransform: 'uppercase' }}>Linh kiện &amp; 3D</div>
              <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#38bdf8' }}>
                {STARTER_COMPONENTS.length}+ gói
              </div>
            </div>
            <div className="hero-kpi" onClick={() => setActiveTab('edgeai')} style={{ cursor: 'pointer' }}>
              <div style={{ fontSize: '0.68rem', color: '#94a5c2', textTransform: 'uppercase' }}>Model AI Biên</div>
              <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#34d399' }}>
                {GITHUB_EDGE_AI_MODELS.length} model
              </div>
            </div>
            <div className="hero-kpi" onClick={() => setActiveTab('pcbshops')} style={{ cursor: 'pointer' }}>
              <div style={{ fontSize: '0.68rem', color: '#94a5c2', textTransform: 'uppercase' }}>PCB Tham khảo</div>
              <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#c084fc' }}>
                {GITHUB_PCB_PROJECTS.length} mạch
              </div>
            </div>
            <div className="hero-kpi" onClick={() => setActiveTab('deploy')} style={{ cursor: 'pointer' }}>
              <div style={{ fontSize: '0.68rem', color: '#94a5c2', textTransform: 'uppercase' }}>Server Hosting</div>
              <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 800, color: '#fbbf24' }}>
                0đ / tháng
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="main-layout">
        <main style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <AdSlot
            placement="topLeaderboard"
            label="Banner Quảng Cáo Đầu Trang (Leaderboard)"
            dimensions="728×90"
            onConfigureClick={() => setActiveTab('deploy')}
          />

          {activeTab === 'library' && <LibraryVault />}
          {activeTab === 'pcbshops' && <SuppliersAndPcbGuide />}
          {activeTab === 'hardware' && <HardwareStudio />}
          {activeTab === 'firmware' && <FirmwareStudio />}
          {activeTab === 'edgeai' && <EdgeAiStudio />}
          {activeTab === 'deploy' && <MonetizationDeployHub />}

          <AdSlot
            placement="bottomBanner"
            label="Quảng Cáo Cuối Công Cụ (In-Article / Multiplex)"
            dimensions="Responsive"
            onConfigureClick={() => setActiveTab('deploy')}
          />
        </main>

        <aside className="sidebar-stack">
          <AdSlot
            placement="sidebarCard"
            label="Quảng Cáo Sidebar (Carbon Ads / AdSense)"
            dimensions="300×250"
            onConfigureClick={() => setActiveTab('deploy')}
          />

          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <strong style={{ fontSize: '0.9rem' }}>Thuê / Donate qua MoMo</strong>
              <span className="badge" style={{ background: 'rgba(216,45,139,0.18)', color: '#f472b6', border: '1px solid #d82d8b' }}>
                BKC · VietQR
              </span>
            </div>
            <p style={{ fontSize: '0.79rem', color: '#94a5c2', margin: '0 0 0.75rem' }}>
              Cần làm gấp bộ thư viện Altium/KiCad, vẽ PCB 2–4 lớp hoặc code Firmware &amp; TinyML? Quét QR MoMo để đặt dịch vụ trực tiếp.
            </p>
            <div style={{ background: '#fdf2f8', borderRadius: 10, padding: '0.6rem', textAlign: 'center' }}>
              <img
                src={MONETIZATION_CONFIG.momo.qrImagePath}
                alt="QR MoMo TRAN QUANG DAT"
                style={{ width: '100%', maxWidth: 185, borderRadius: 8 }}
              />
              <div style={{ color: '#831843', fontWeight: 700, fontSize: '0.84rem', marginTop: 4 }}>
                {MONETIZATION_CONFIG.momo.accountName}
              </div>
              <div className="mono" style={{ color: '#9d174d', fontSize: '0.75rem' }}>
                {MONETIZATION_CONFIG.momo.maskedPhone}
              </div>
            </div>
            <button className="btn btn-momo" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => setMomoOpen(true)}>
              Xem bảng giá dịch vụ
            </button>
          </div>
        </aside>
      </div>

      <MomoModal open={momoOpen} onClose={() => setMomoOpen(false)} />
      <LegalFooter />
    </div>
  );
}

export default App;
