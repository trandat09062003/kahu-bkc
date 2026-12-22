import { useState } from 'react';
import { FileText, Mail, Shield, X } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetization';

type LegalDoc = 'about' | 'privacy' | 'terms' | 'contact' | null;

export function LegalFooter() {
  const [activeDoc, setActiveDoc] = useState<LegalDoc>(null);

  return (
    <>
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          background: 'rgba(6, 9, 19, 0.9)',
          padding: '1.15rem 1.25rem',
          marginTop: 'auto',
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          <div>
            <strong style={{ color: '#edf2fb' }}>KAHU.com · BK-Component (BKC)</strong> — Nền tảng Thư viện Linh kiện EDA, Thiết kế Phần cứng, Firmware &amp; AI Biên.
          </div>
          <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap' }}>
            <button className="btn btn-sm" onClick={() => setActiveDoc('about')}>
              Giới thiệu
            </button>
            <button className="btn btn-sm" onClick={() => setActiveDoc('privacy')}>
              <Shield size={13} /> Chính sách bảo mật
            </button>
            <button className="btn btn-sm" onClick={() => setActiveDoc('terms')}>
              <FileText size={13} /> Điều khoản sử dụng
            </button>
            <button className="btn btn-sm" onClick={() => setActiveDoc('contact')}>
              <Mail size={13} /> Liên hệ &amp; Đặt mạch
            </button>
          </div>
        </div>
      </footer>

      {activeDoc && (
        <div className="modal-backdrop" onClick={() => setActiveDoc(null)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
              <strong style={{ fontSize: '1.05rem', color: '#38bdf8' }}>
                {activeDoc === 'about' && 'Giới thiệu BK-Component (BKC · KAHU.com)'}
                {activeDoc === 'privacy' && 'Chính sách bảo mật (Privacy Policy)'}
                {activeDoc === 'terms' && 'Điều khoản sử dụng (Terms of Service)'}
                {activeDoc === 'contact' && 'Liên hệ & Đặt dịch vụ Phần cứng / PCB'}
              </strong>
              <button className="btn btn-sm" onClick={() => setActiveDoc(null)}>
                <X size={15} />
              </button>
            </div>

            {activeDoc === 'about' && (
              <div style={{ fontSize: '0.86rem', color: '#cfe3ff', lineHeight: 1.7 }}>
                <p>
                  <strong>KAHU.com (BK-Component — ký hiệu BKC)</strong> được xây dựng nhằm giúp kỹ sư điện tử, sinh viên và maker tiết kiệm thời gian tìm kiếm Symbol, Footprint, mô hình 3D STEP, tính toán mạch PCB, sinh khung Firmware và tối ưu AI Biên (TinyML).
                </p>
                <p>
                  Các công cụ tính toán chạy trực tiếp trên trình duyệt người dùng giúp hệ thống duy trì miễn phí lâu dài.
                </p>
              </div>
            )}

            {activeDoc === 'privacy' && (
              <div style={{ fontSize: '0.86rem', color: '#cfe3ff', lineHeight: 1.7 }}>
                <p>
                  <strong>1. Dữ liệu cục bộ:</strong> Các thông số tính mạch, thanh ghi, lượt tải và danh mục linh kiện bạn đóng góp cục bộ được lưu trong <code className="mono">localStorage</code> trên trình duyệt của bạn (trừ khi bạn chủ động gửi vào kho cộng đồng).
                </p>
                <p>
                  <strong>2. Cookie &amp; Quảng cáo:</strong> Khi kích hoạt mạng quảng cáo (như Google AdSense), bên thứ ba có thể sử dụng cookie để hiển thị quảng cáo phù hợp. Người dùng có thể tắt cookie cá nhân hóa trong cài đặt trình duyệt hoặc Cài đặt quảng cáo Google.
                </p>
                <p>
                  <strong>3. Liên kết ngoài:</strong> Website chứa liên kết tới Google Drive, OneDrive, GitHub, SnapMagic, Ultra Librarian, JLCPCB, PCBWay, LCSC, DigiKey, Shopee VN. Chúng tôi không lưu mật khẩu hay thông tin thanh toán của bạn trên các trang đó.
                </p>
              </div>
            )}

            {activeDoc === 'terms' && (
              <div style={{ fontSize: '0.86rem', color: '#cfe3ff', lineHeight: 1.7 }}>
                <p>
                  <strong>1. Sử dụng thư viện EDA &amp; Công thức kỹ thuật:</strong> Các Footprint, mô hình 3D STEP, đoạn code Firmware và kết quả tính toán IPC-2221/TinyML mang tính hỗ trợ thiết kế. Kỹ sư cần kiểm tra chéo với Datasheet nhà sản xuất và chạy DRC trước khi đặt sản xuất PCB hàng loạt.
                </p>
                <p>
                  <strong>2. Đóng góp cộng đồng (Give-to-Get):</strong> Link Google Drive / OneDrive / GitHub chia sẻ lên kho phải là tài nguyên hợp pháp, không chứa mã độc.
                </p>
              </div>
            )}

            {activeDoc === 'contact' && (
              <div style={{ fontSize: '0.86rem', color: '#cfe3ff', lineHeight: 1.7 }}>
                <p>
                  <strong>Chủ quản dự án:</strong> {MONETIZATION_CONFIG.momo.accountName} (GitHub: <code className="mono">trandat09062003</code>)
                </p>
                <p>
                  <strong>Email liên hệ:</strong> <code className="mono">trandat09062003@gmail.com</code>
                </p>
                <p>
                  <strong>Hỗ trợ kỹ thuật / Đặt thiết kế PCB &amp; Firmware:</strong> Sử dụng mục &quot;Ủng hộ / Thuê (MoMo)&quot; ở góc trên phải hoặc gửi yêu cầu qua GitHub Issues của dự án.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
