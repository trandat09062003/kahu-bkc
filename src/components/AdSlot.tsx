import { useEffect, useRef } from 'react';
import { Megaphone } from 'lucide-react';
import { MONETIZATION_CONFIG } from '../config/monetization';

interface AdSlotProps {
  placement: 'topLeaderboard' | 'sidebarCard' | 'bottomBanner';
  label: string;
  dimensions: string;
  onConfigureClick?: () => void;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSlot({ placement, label, dimensions, onConfigureClick }: AdSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const clientId = MONETIZATION_CONFIG.adsenseClientId;
  const slotId = MONETIZATION_CONFIG.adsenseSlots[placement];
  const isAdSenseActive = Boolean(clientId && slotId);

  useEffect(() => {
    if (!isAdSenseActive) return;

    const existingScript = document.querySelector('script[data-edgeforge-adsense="true"]');
    if (!existingScript) {
      const s = document.createElement('script');
      s.async = true;
      s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
      s.crossOrigin = 'anonymous';
      s.dataset.edgeforgeAdsense = 'true';
      document.head.appendChild(s);
    }

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push during strict mode
    }
  }, [isAdSenseActive, clientId, slotId]);

  if (isAdSenseActive) {
    return (
      <div className="ad-slot" ref={containerRef}>
        <span className="ad-tag">Quảng cáo</span>
        <ins
          className="adsbygoogle"
          style={{ display: 'block', minHeight: placement === 'sidebarCard' ? 250 : 90 }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    );
  }

  return (
    <div
      className="ad-slot"
      style={{
        minHeight: placement === 'sidebarCard' ? 210 : 84,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      <span className="ad-tag">Ad Slot · {dimensions}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#38bdf8', fontSize: '0.84rem', fontWeight: 600 }}>
        <Megaphone size={15} />
        {label}
      </div>
      <div style={{ fontSize: '0.77rem', color: '#93a4bd', lineHeight: 1.4 }}>
        Vị trí quảng cáo sẵn sàng cho <strong>Google AdSense / Adsterra / Carbon Ads</strong> để bù chi phí xử lý &amp; tạo thu nhập.
      </div>
      {onConfigureClick && (
        <div>
          <button className="btn btn-sm" onClick={onConfigureClick}>
            Hướng dẫn gắn mã quảng cáo
          </button>
        </div>
      )}
    </div>
  );
}

