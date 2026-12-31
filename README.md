# redflag

Web theo dõi lộ trình học An ninh mạng, với mục tiêu hoàn thành 500 lab từ PortSwigger, TryHackMe, HackTheBox, VulnHub, OffSec Proving Grounds và ROP Emporium.

![Dashboard của redflag](docs/screenshot.png)

- Dashboard: bộ đếm lab, streak, heatmap luyện tập, tiến độ theo mảng
- Kho 500 lab có link nguồn, tìm kiếm và lọc
- Thêm lab có gợi ý tên, tự điền nguồn và tự chọn mảng liên quan
- Checklist methodology cho từng lab
- Xuất/nhập dữ liệu JSON, dark/light mode

Công nghệ: Next.js, TypeScript, Tailwind CSS, Radix UI, Recharts.

## Chạy trên máy

Cần Node.js 20.9 trở lên.

```bash
git clone https://github.com/unknownvibecoder/LabsTracker.git
cd LabsTracker
npm install
npm run dev
```

Mở http://localhost:3000. Dữ liệu nằm trong localStorage của trình duyệt.

Kiểm tra bản production: `npm run build && npm start`.

## Cấu trúc

```
app/                    route, layout, design tokens (globals.css)
components/ui/          thành phần nền: Button, Dialog, Field, Panel, Progress
components/layout/      sidebar, topbar, theme
components/dashboard/   các khối của Dashboard
components/settings/    xuất/nhập dữ liệu
components/labs/        badge, drawer chi tiết, form thêm lab, tìm kiếm
lib/data/               repository, state, danh mục 500 lab (catalog.json)
scripts/catalog/        nguồn và script tạo danh mục
lib/stats.ts            tính KPI, streak, heatmap, tiến độ
```

## Nguồn danh mục lab

| Nền tảng | Tên và link lấy từ | Độ khó lấy từ |
|---|---|---|
| PortSwigger | portswigger.net/web-security/all-labs | Apprentice = Easy, Practitioner = Medium |
| VulnHub | vulnhub.com/timeline | mô tả của tác giả; không ghi thì "Chưa xếp hạng" |
| TryHackMe | hai danh sách GitHub (MIT): adnan-kutay-yuksel/tryhackme-all-rooms-database, shinbatsu/tryhackme-awesome | chỉ nhận room mà hai danh sách khớp nhau |
| HackTheBox | bảng của Kyuu-Ji/htb-write-up | cùng bảng |
| OffSec PG | danh sách của LainKusanagi | chưa xếp hạng |
| ROP Emporium | ropemporium.com | chưa xếp hạng |

Phân mảng (Web, AD, Pwn...) là do người tạo danh mục xếp, không phải của nền tảng.

Đưa lên GitHub, Vercel và tên miền: `docs/DEPLOY.md`.

Thiết kế hệ thống và database schema dự kiến: `docs/ARCHITECTURE.md`.
