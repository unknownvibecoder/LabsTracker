# Đưa redflag lên GitHub và ra tên miền

Luồng hoạt động: code trên máy → `git push` lên GitHub → Vercel tự build → web cập nhật.

## 1. GitHub

Repository: https://github.com/unknownvibecoder/LabsTracker

Lấy code về máy để chạy và sửa:

```bash
git clone https://github.com/unknownvibecoder/LabsTracker.git
cd LabsTracker
npm install
npm run dev
```

## 2. Vercel

1. Vào https://vercel.com, đăng nhập bằng GitHub.
2. Chọn **Add New → Project**, import repository `LabsTracker`.
3. Giữ nguyên cấu hình (Vercel tự nhận ra Next.js), bấm **Deploy**.

Web có địa chỉ dạng `labstracker-xxx.vercel.app`, kèm HTTPS.

## 3. Tên miền riêng

1. Mua tên miền ở một nhà đăng ký.
2. Trong Vercel: project → **Settings → Domains**, thêm tên miền.
3. Vercel hiện các bản ghi DNS cần tạo. Chép đúng các bản ghi đó vào trang quản lý DNS của nhà đăng ký. Thường gồm:
   - bản ghi `A` cho tên miền gốc (`example.xyz`)
   - bản ghi `CNAME` cho `www`
4. Chờ DNS cập nhật. Vercel tự cấp chứng chỉ HTTPS.

## 4. Cập nhật web

```bash
git add .
git commit -m "Mô tả thay đổi"
git push
```

## Chuyển tiến độ sang địa chỉ mới

Dữ liệu nằm trong localStorage nên gắn với từng địa chỉ web. Ở địa chỉ cũ vào **Cài đặt → Xuất dữ liệu**, ở địa chỉ mới vào **Cài đặt → Nhập dữ liệu**.
