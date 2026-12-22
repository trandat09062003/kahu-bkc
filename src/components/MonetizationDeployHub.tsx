import { Cloud, DollarSign, ExternalLink, QrCode, Server, ShieldAlert } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetization';

export function MonetizationDeployHub() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Server size={19} color="#22c55e" />
              Server Miễn Phí 0đ — Kiến trúc tối ưu chi phí xử lý
            </h2>
            <p className="card-desc">
              Toàn bộ công cụ tính mạch, sinh code Firmware và train/lượng tử hóa TinyML hiện tại chạy 100% trên trình duyệt người dùng, nên chi phí CPU server = 0đ.
            </p>
          </div>
          <span className="badge badge-ok">Băng thông không giới hạn</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nền tảng miễn phí</th>
                <th>Hạn mức Free Tier</th>
                <th>Đặt quảng cáo thương mại?</th>
                <th>Phù hợp dùng cho phần nào</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Cloudflare Pages + Workers</strong>
                  <div style={{ fontSize: '0.75rem', color: '#22c55e' }}>Khuyên dùng số 1</div>
                </td>
                <td>
                  Băng thông tĩnh <strong>không giới hạn</strong>, 500 build/tháng, 100.000 request Workers/ngày, D1 SQLite 5GB
                </td>
                <td>
                  <span className="badge badge-ok">Được phép</span>
                </td>
                <td>Deploy toàn bộ website EdgeForge Studio + API nhẹ nếu cần</td>
              </tr>
              <tr>
                <td>
                  <strong>GitHub Pages</strong>
                </td>
                <td>1 GB dung lượng repo, 100 GB băng thông mềm/tháng</td>
                <td>
                  <span className="badge badge-ok">Được phép</span>
                </td>
                <td>Backup hoặc host bản tĩnh thuần túy từ GitHub repo</td>
              </tr>
              <tr>
                <td>
                  <strong>Render (Free Web Service)</strong>
                </td>
                <td>750 giờ/tháng, 5 GB băng thông/tháng (tự sleep sau 15 phút rảnh)</td>
                <td>
                  <span className="badge badge-ok">Được phép</span>
                </td>
                <td>Nếu sau này gắn thêm backend Python chuyển đổi file `.onnx` → `.tflite`</td>
              </tr>
              <tr>
                <td>
                  <strong>Hugging Face Spaces</strong>
                </td>
                <td>Static Space miễn phí; ZeroGPU miễn phí ~5 phút GPU/ngày</td>
                <td>
                  <span className="badge badge-info">Demo AI</span>
                </td>
                <td>Chạy demo AI nặng (YOLO / Audio / Vision) nhúng iframe vào web</td>
              </tr>
              <tr>
                <td>
                  <strong>Vercel Hobby</strong>
                </td>
                <td>100 GB băng thông/tháng</td>
                <td>
                  <span className="badge badge-err">
                    <ShieldAlert size={12} /> Cấm thương mại
                  </span>
                </td>
                <td>Chỉ dùng test cá nhân, KHÔNG dùng để gắn quảng cáo kiếm tiền</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1rem', padding: '0.9rem', borderRadius: 10, background: '#070a10', border: '1px solid #243247' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, fontSize: '0.88rem', marginBottom: 6 }}>
            <Cloud size={16} color="#38bdf8" />
            Lệnh deploy Frontend + Backend lưu Kho Linh Kiện lên Cloudflare miễn phí 0đ:
          </div>
          <pre className="code-block" style={{ margin: 0, border: 'none', padding: 0 }}>
{`# 1. Deploy Frontend tĩnh lên Cloudflare Pages (băng thông không giới hạn)
npm run build
npx wrangler pages deploy dist --project-name=edgeforge-studio

# 2. (Tùy chọn) Deploy Backend Cloudflare Worker + D1 (5GB DB, 5M đọc/ngày, 100k ghi/ngày miễn phí)
cd cloudflare-worker
npx wrangler d1 create edgeforge-library-db
npx wrangler d1 execute edgeforge-library-db --remote --file=./schema.sql
npx wrangler deploy
# Sau đó dán URL Worker vào biến môi trường VITE_LIBRARY_API_URL khi build frontend!`}
          </pre>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <DollarSign size={19} color="#f59e0b" />
              Kích hoạt Quảng cáo &amp; Nhận tiền về MoMo ({MONETIZATION_CONFIG.momo.accountName})
            </h2>
            <p className="card-desc">
              Kết hợp 2 nguồn thu: (1) Quảng cáo tự động bù chi phí &amp; (2) Dịch vụ thiết kế mạch/firmware nhận trực tiếp qua QR MoMo.
            </p>
          </div>
        </div>

        <div className="grid-2">
          <div className="stat-box">
            <div style={{ fontWeight: 600, marginBottom: 6, color: '#38bdf8' }}>Bước 1: Gắn mã quảng cáo thật</div>
            <ol style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.82rem', color: '#cfe3ff', lineHeight: 1.6 }}>
              <li>
                <strong>Site mới ít traffic:</strong> Đăng ký <strong>Adsterra</strong> (duyệt nhanh, không kén traffic) hoặc tạo nội dung blog kỹ thuật chất lượng để duyệt <strong>Google AdSense</strong>.
              </li>
              <li>
                <strong>Site kỹ thuật nhiều dev truy cập:</strong> Đăng ký thêm <strong>Carbon Ads</strong> (trả giá cao cho ngách IT/Phần cứng).
              </li>
              <li>
                Mở file <code className="mono">src/config/monetization.ts</code>, điền <code className="mono">adsenseClientId</code> và 3 mã slot (<code className="mono">topLeaderboard</code>, <code className="mono">sidebarCard</code>, <code className="mono">bottomBanner</code>) rồi build lại.
              </li>
            </ol>
            <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <a className="btn btn-sm" href="https://adsense.google.com/" target="_blank" rel="noreferrer">
                Google AdSense <ExternalLink size={12} />
              </a>
              <a className="btn btn-sm" href="https://adsterra.com/" target="_blank" rel="noreferrer">
                Adsterra <ExternalLink size={12} />
              </a>
              <a className="btn btn-sm" href="https://www.carbonads.net/" target="_blank" rel="noreferrer">
                Carbon Ads <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div className="stat-box" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <img
              src={MONETIZATION_CONFIG.momo.qrImagePath}
              alt="QR MoMo"
              style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 10, border: '1px solid #d82d8b', flexShrink: 0 }}
            />
            <div>
              <div className="badge" style={{ background: 'rgba(216,45,139,0.18)', color: '#f472b6', border: '1px solid #d82d8b' }}>
                <QrCode size={12} /> MoMo VietQR đã gắn sẵn
              </div>
              <div style={{ fontWeight: 700, marginTop: 6 }}>{MONETIZATION_CONFIG.momo.accountName}</div>
              <div className="mono" style={{ fontSize: '0.8rem', color: '#93a4bd' }}>
                SĐT: {MONETIZATION_CONFIG.momo.maskedPhone}
              </div>
              <div style={{ fontSize: '0.79rem', color: '#93a4bd', marginTop: 6 }}>
                Khách dùng web miễn phí có thể quét QR ủng hộ hoặc thuê bạn review mạch, viết firmware, tối ưu TinyML ngay.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

