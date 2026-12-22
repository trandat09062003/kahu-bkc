# KAHU.com · BK-Component (BKC)

**KAHU.com** (**BK-Component**, ký hiệu **BKC**) — Nền tảng công cụ miễn phí hỗ trợ kỹ sư phần cứng:
- **Kho Linh Kiện EDA (Symbol, Footprint, 3D STEP, PCB Layout)** gồm 8 nhóm: Điện trở, Tụ điện, Cuộn cảm, Diode & LED, Transistor, MOSFET, IC & MCU, Module & Jack.
- Tích hợp **tải trực tiếp file `.step`, `.kicad_mod`, `.tflite`** từ kho nội bộ, liên kết **Google Drive / OneDrive / SnapMagic / Ultra Librarian / GrabCAD**, kèm **giá tham khảo & link mua (LCSC, DigiKey, Shopee VN)**.
- Cơ chế **Give-to-Get**: Đẩy 1 thư viện linh kiện lên kho để mở khóa `+3 lượt tải`.
- **Xưởng PCB & Shop uy tín**: JLCPCB, PCBWay, Thegioiic, Mạch in Tuấn Cường, PCB24H, LCSC, DigiKey, Hshop, Nshop + **5 dự án PCB Altium mẫu** từ GitHub BKC.
- **Thiết kế Phần cứng**, **Firmware Studio**, **AI Biên (TinyML Model Zoo + Analyzer + Trainer INT8)**.
- **Server miễn phí 0đ**: Frontend deploy trên **GitHub Pages / Cloudflare Pages** (hỗ trợ gắn tên miền `KAHU.com`), Backend tùy chọn trên **Cloudflare Workers + D1**.

## Chạy cục bộ
```bash
npm install
npm run dev
```

## Trỏ tên miền `KAHU.com`
1. Vào **GitHub Repo → Settings → Pages → Custom domain**, nhập `kahu.com` (hoặc gắn qua **Cloudflare Pages** để có CDN + DNS miễn phí).
2. Cấu hình DNS tại nhà cung cấp tên miền (`A` records tới IP GitHub Pages hoặc `CNAME` tới `<username>.github.io`).
