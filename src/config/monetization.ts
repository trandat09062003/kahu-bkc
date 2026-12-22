export interface MonetizationConfig {
  /** Thay bằng Publisher ID thật của Google AdSense khi được duyệt (ví dụ: 'ca-pub-1234567890123456') */
  adsenseClientId: string;
  /** ID từng vị trí quảng cáo AdSense */
  adsenseSlots: {
    topLeaderboard: string;
    sidebarCard: string;
    bottomBanner: string;
  };
  /** Hoặc dùng Adsterra (duyệt nhanh cho site mới): điền link script / key của bạn */
  adsterraBannerScriptUrl: string;
  /** Hoặc Carbon Ads (cho site dev/kỹ thuật có traffic tốt) */
  carbonServeUrl: string;
  /** Thông tin nhận ủng hộ / thuê thiết kế trực tiếp qua MoMo VietQR */
  momo: {
    accountName: string;
    maskedPhone: string;
    qrImagePath: string;
    suggestedServices: Array<{
      title: string;
      priceRange: string;
      turnaround: string;
      description: string;
    }>;
  };
}

export const MONETIZATION_CONFIG: MonetizationConfig = {
  adsenseClientId: '',
  adsenseSlots: {
    topLeaderboard: '',
    sidebarCard: '',
    bottomBanner: '',
  },
  adsterraBannerScriptUrl: '',
  carbonServeUrl: '',
  momo: {
    accountName: 'TRAN QUANG DAT',
    maskedPhone: '*******531',
    qrImagePath: './momo-qr.jpg',
    suggestedServices: [
      {
        title: 'Ủng hộ duy trì Server & Công cụ',
        priceRange: '20.000đ – 50.000đ',
        turnaround: 'Tức thì',
        description: 'Góp phần giữ toàn bộ công cụ tính mạch, sinh firmware và Edge AI miễn phí 100%.',
      },
      {
        title: 'Review Schematic / PCB 2–4 lớp',
        priceRange: '200.000đ – 500.000đ',
        turnaround: '24–48 giờ',
        description: 'Kiểm tra nguồn, chống nhiễu, đi dây chuẩn cho ESP32 / STM32 / RP2040.',
      },
      {
        title: 'Viết Firmware Driver & FreeRTOS',
        priceRange: '300.000đ – 1.500.000đ',
        turnaround: '2–5 ngày',
        description: 'Code sạch C/C++ (ESP-IDF, STM32 HAL, Arduino) đọc cảm biến, MQTT/BLE, OTA.',
      },
      {
        title: 'Tối ưu & Nạp AI Biên (TinyML INT8)',
        priceRange: '500.000đ – 2.500.000đ',
        turnaround: '3–7 ngày',
        description: 'Quantize model TFLite Micro / ONNX chạy thời gian thực trên ESP32-S3 / Cortex-M.',
      },
    ],
  },
};

export function hasActiveAdNetwork(cfg: MonetizationConfig = MONETIZATION_CONFIG): boolean {
  return Boolean(cfg.adsenseClientId || cfg.adsterraBannerScriptUrl || cfg.carbonServeUrl);
}

