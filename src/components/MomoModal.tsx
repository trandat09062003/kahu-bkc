import { HeartHandshake, X } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetization';

interface MomoModalProps {
  open: boolean;
  onClose: () => void;
}

export function MomoModal({ open, onClose }: MomoModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: '1.05rem' }}>
            <HeartHandshake size={20} color="#d82d8b" />
            Ủng hộ &amp; Đặt dịch vụ Thiết kế Phần cứng / Firmware / Edge AI
          </div>
          <button className="btn btn-sm" onClick={onClose} aria-label="Đóng">
            <X size={15} />
          </button>
        </div>

        <div className="grid-2" style={{ alignItems: 'center' }}>
          <div style={{ textAlign: 'center', background: '#fdf2f8', padding: '1rem', borderRadius: 12 }}>
            <img
              src={MONETIZATION_CONFIG.momo.qrImagePath}
              alt="MoMo VietQR"
              style={{ width: '100%', maxWidth: 230, borderRadius: 10 }}
            />
            <div style={{ color: '#831843', fontWeight: 700, marginTop: 8 }}>{MONETIZATION_CONFIG.momo.accountName}</div>
            <div className="mono" style={{ color: '#9d174d', fontSize: '0.82rem' }}>
              MoMo / VietQR · {MONETIZATION_CONFIG.momo.maskedPhone}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {MONETIZATION_CONFIG.momo.suggestedServices.map((svc) => (
              <div key={svc.title} className="stat-box">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                  <strong style={{ fontSize: '0.86rem' }}>{svc.title}</strong>
                  <span className="mono" style={{ color: '#f472b6', fontSize: '0.8rem', fontWeight: 600 }}>
                    {svc.priceRange}
                  </span>
                </div>
                <div style={{ fontSize: '0.78rem', color: '#93a4bd', marginTop: 4 }}>{svc.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

