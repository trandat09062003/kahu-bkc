import { BookCheck, Cpu, ExternalLink, Factory, Globe2, Layers, ShoppingBag } from 'lucide-react';
import { GITHUB_PCB_PROJECTS } from '../data/componentLibrary';

interface PartnerLink {
  name: string;
  badge: string;
  url: string;
  strengths: string;
  bestFor: string;
}

const PCB_INTERNATIONAL: PartnerLink[] = [
  {
    name: 'JLCPCB',
    badge: 'Phổ biến nhất',
    url: 'https://jlcpcb.com',
    strengths: 'Giá mạch mẫu 2 lớp rất rẻ, hỗ trợ lắp ráp SMT (PCBA) đồng bộ linh kiện từ LCSC, in 3D & CNC.',
    bestFor: 'Mạch mẫu R&D, đồ án sinh viên, sản xuất lô nhỏ–vừa 2–8 lớp.',
  },
  {
    name: 'PCBWay',
    badge: 'Kỹ thuật cao',
    url: 'https://www.pcbway.com',
    strengths: 'Hỗ trợ kỹ thuật duyệt Gerber kỹ, mạnh về mạch dẻo (FPC), nhôm tản nhiệt, dung sai cao.',
    bestFor: 'Mạch phức tạp, yêu cầu hoàn thiện bề mặt đặc biệt hoặc gia công cơ khí kèm theo.',
  },
];

const PCB_VIETNAM: PartnerLink[] = [
  {
    name: 'Thegioiic (Thế Giới IIC)',
    badge: 'PCB + Linh kiện + VAT',
    url: 'https://www.thegioiic.com',
    strengths: 'Đặt mạch PCB 2–6 lớp, dịch vụ hàn dán SMT tại Việt Nam và bán linh kiện chính hãng.',
    bestFor: 'Doanh nghiệp, lab cần hóa đơn VAT và trao đổi trực tiếp bằng tiếng Việt.',
  },
  {
    name: 'Mạch in Tuấn Cường (TCT)',
    badge: 'Hà Nội & TP.HCM',
    url: 'https://machintuancuong.com',
    strengths: 'Nhận đặt mạch in mẫu và gia công lắp ráp SMT nhanh trong nước.',
    bestFor: 'Cần nhận mạch thuận tiện ở khu vực Hà Nội / TP.HCM.',
  },
  {
    name: 'Kha Thành (PCB24H)',
    badge: 'Làm mạch nhanh',
    url: 'https://pcb24h.com',
    strengths: 'Chuyên dịch vụ gia công mạch in nhanh tại TP.HCM (có gói hỏa tốc).',
    bestFor: 'Cần gấp mạch test trong thời gian ngắn.',
  },
];

const COMPONENT_SHOPS: PartnerLink[] = [
  {
    name: 'LCSC Electronics',
    badge: 'SMD Giá tốt',
    url: 'https://www.lcsc.com',
    strengths: 'Kho linh kiện dán (trở, tụ, cuộn cảm, IC, MOSFET) giá rẻ, có sẵn mã C-code khớp JLCPCB PCBA.',
    bestFor: 'Mua linh kiện SMD số lượng và đặt hàn mạch tự động.',
  },
  {
    name: 'DigiKey',
    badge: 'Chính hãng Quốc tế',
    url: 'https://www.digikey.com',
    strengths: 'Hàng chính hãng 100%, datasheet chuẩn và nhiều file CAD/3D từ nhà sản xuất.',
    bestFor: 'Linh kiện đặc chủng, dự án công nghiệp yêu cầu độ tin cậy cao.',
  },
  {
    name: 'Hshop.vn',
    badge: 'Shop VN (TP.HCM)',
    url: 'https://hshop.vn',
    strengths: 'Đầy đủ module cảm biến, kit ESP32/STM32/Arduino, phụ kiện robot & dụng cụ đo.',
    bestFor: 'Mua nhanh đồ án, prototyping tại Việt Nam.',
  },
  {
    name: 'Nshopvn.com',
    badge: 'Shop VN (HN & HCM)',
    url: 'https://nshopvn.com',
    strengths: 'Hệ thống cửa hàng lớn cả Hà Nội và TP.HCM, nhiều linh kiện DIY, nguồn, động cơ.',
    bestFor: 'Mua lẻ nhanh trực tiếp hoặc ship nội địa 1–2 ngày.',
  },
];

const EDA_PORTALS: PartnerLink[] = [
  {
    name: 'SnapMagic (SnapEDA)',
    badge: 'Symbol + Footprint + 3D',
    url: 'https://www.snapeda.com',
    strengths: 'Tải miễn phí thư viện chuẩn cho KiCad, Altium, Eagle, OrCAD.',
    bestFor: 'Tìm nhanh IC, connector, MOSFET chưa có trong thư viện mặc định.',
  },
  {
    name: 'Ultra Librarian',
    badge: 'Chuẩn hãng',
    url: 'https://app.ultralibrarian.com',
    strengths: 'Thư viện được kiểm chứng trực tiếp từ các hãng bán dẫn lớn.',
    bestFor: 'Các dòng vi điều khiển STM32, TI, Microchip, Infineon.',
  },
  {
    name: 'KiCad Official GitLab',
    badge: 'Mã nguồn mở 0đ',
    url: 'https://gitlab.com/kicad/libraries',
    strengths: 'Kho thư viện chính thức hàng nghìn footprint & 3D STEP miễn phí.',
    bestFor: 'Bộ nền tảng cho trở, tụ, cuộn cảm, diode, transistor, MOSFET.',
  },
  {
    name: 'GrabCAD 3D Library',
    badge: 'File 3D .STEP',
    url: 'https://grabcad.com/library',
    strengths: 'Kho mô hình 3D cơ khí chi tiết của pin, hộp vỏ, tản nhiệt, đầu nối.',
    bestFor: 'Kiểm tra va chạm vỏ hộp 3D trước khi đặt mạch.',
  },
];

function LinkGrid({ items }: { items: PartnerLink[] }) {
  return (
    <div className="grid-2">
      {items.map((item) => (
        <div key={item.name} className="stat-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: '0.94rem', color: '#38bdf8' }}>{item.name}</strong>
              <span className="badge badge-info">{item.badge}</span>
            </div>
            <p style={{ margin: '6px 0 4px', fontSize: '0.8rem', color: '#e6edf7' }}>{item.strengths}</p>
            <div style={{ fontSize: '0.76rem', color: '#93a4bd' }}>
              <strong>Phù hợp:</strong> {item.bestFor}
            </div>
          </div>
          <div>
            <a className="btn btn-sm btn-primary" href={item.url} target="_blank" rel="noreferrer">
              Truy cập website <ExternalLink size={12} />
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

export function SuppliersAndPcbGuide() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Factory size={19} color="#38bdf8" />
              Đơn vị Sản xuất PCB / PCBA Quốc tế &amp; Việt Nam
            </h2>
            <p className="card-desc">
              Tổng hợp các xưởng làm mạch in PCB và shop linh kiện uy tín được cộng đồng kỹ sư BKC tin dùng.
            </p>
          </div>
          <span className="badge badge-ok">Link chính thức</span>
        </div>

        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#93a4bd', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Globe2 size={15} /> Xưởng đặt PCB / PCBA Quốc tế
        </div>
        <LinkGrid items={PCB_INTERNATIONAL} />

        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#93a4bd', margin: '1rem 0 8px', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Cpu size={15} /> Đơn vị gia công PCB / SMT tại Việt Nam
        </div>
        <LinkGrid items={PCB_VIETNAM} />
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <ShoppingBag size={19} color="#22c55e" />
              Shop Mua Linh Kiện &amp; Kho Thư Viện EDA Nổi Tiếng
            </h2>
            <p className="card-desc">
              Tra cứu giá linh kiện, mua hàng chính hãng hoặc tải thêm Symbol / Footprint / 3D STEP từ các cổng lớn.
            </p>
          </div>
        </div>

        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#93a4bd', marginBottom: 8 }}>
          Shop linh kiện uy tín (Quốc tế &amp; Việt Nam)
        </div>
        <LinkGrid items={COMPONENT_SHOPS} />

        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#93a4bd', margin: '1rem 0 8px' }}>
          Cổng tải thư viện Symbol · Footprint · 3D miễn phí
        </div>
        <LinkGrid items={EDA_PORTALS} />
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Layers size={19} color="#c084fc" />
              Kho Thiết Kế PCB &amp; Schematic Tham Khảo (BKC Open Hardware)
            </h2>
            <p className="card-desc">
              Các bo mạch Altium (`.PcbDoc`, `.SchDoc`) thực chiến từ GitHub của BKC (`trandat09062003`) để bạn tải về tham khảo đi dây &amp; trích xuất footprint.
            </p>
          </div>
          <span className="badge badge-info">{GITHUB_PCB_PROJECTS.length} Dự án PCB</span>
        </div>
        <div className="grid-2">
          {GITHUB_PCB_PROJECTS.map((proj) => (
            <div key={proj.id} className="stat-box" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 8 }}>
              <div>
                <strong style={{ fontSize: '0.92rem', color: '#c084fc' }}>{proj.name}</strong>
                <div style={{ fontSize: '0.76rem', color: '#38bdf8', marginTop: 3 }}>{proj.mcuOrSystem}</div>
                <div className="mono" style={{ fontSize: '0.73rem', color: '#fbbf24', marginTop: 3 }}>
                  {proj.filesSummary}
                </div>
                <p style={{ margin: '6px 0 0', fontSize: '0.8rem', color: '#cfe3ff' }}>{proj.description}</p>
              </div>
              <div>
                <a className="btn btn-sm btn-primary" href={proj.repoUrl} target="_blank" rel="noreferrer">
                  Mở dự án trên GitHub <ExternalLink size={12} />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card-header" style={{ marginBottom: '0.65rem' }}>
          <div>
            <h2 className="card-title">
              <BookCheck size={19} color="#f59e0b" />
              Checklist 5 bước trước khi xuất file gửi xưởng PCB
            </h2>
          </div>
        </div>
        <ol style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.84rem', color: '#cfe3ff', lineHeight: 1.75 }}>
          <li>
            <strong>Kiểm tra DRC (Design Rule Check):</strong> Đường mạch tín hiệu tối thiểu ≥ 6 mil (0.15mm), khe hở ≥ 6 mil, lỗ khoan Via tối thiểu 0.3mm / đường kính ngoài 0.6mm cho gói giá rẻ.
          </li>
          <li>
            <strong>Xác nhận lại chiều linh kiện có cực:</strong> Vạch Cathode trên Diode, cực âm (-) tụ hóa, chân 1 (Gate/Base/Drain) của MOSFET và SOT-23 khớp với Datasheet.
          </li>
          <li>
            <strong>Xuất bộ file Gerber chuẩn:</strong> Định dạng <code className="mono">Gerber RS-274X</code> (Top/Bottom Copper, Soldermask, Silkscreen, Edge.Cuts) + file khoan <code className="mono">Excellon Drill (.drl)</code> nén chung 1 file `.zip`.
          </li>
          <li>
            <strong>Nếu đặt hàn dán SMT (PCBA):</strong> Xuất thêm file <code className="mono">BOM (.csv)</code> và <code className="mono">Pick &amp; Place / CPL (.csv)</code>, kiểm tra góc xoay linh kiện trên viewer của JLCPCB/PCBWay.
          </li>
          <li>
            <strong>Kiểm tra va chạm cơ khí 3D:</strong> Đảm bảo chiều cao tụ hóa, cuộn cảm, cổng USB/Type-C không cấn vỏ hộp trước khi chốt đơn.
          </li>
        </ol>
      </div>
    </div>
  );
}

