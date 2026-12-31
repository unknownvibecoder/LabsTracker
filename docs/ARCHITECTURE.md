# Kiến trúc Redflag

## Sitemap

| Route | Nội dung | Module |
|---|---|---|
| `/` | Dashboard | 1 (đã xong) |
| `/labs` | Kho lab: danh sách và bộ lọc (đã xong); Kanban, sửa mảng | 2 |
| `/labs/[id]` | Chi tiết lab, methodology, write-up | 3 |
| `/roadmap` | Checklist kỹ năng theo mảng | 3 |
| `/writeups` | Danh sách write-up | 3 |
| `/settings` | Xuất/nhập JSON (đã xong); mục tiêu tuần, tài khoản | 4 |
| `/login`, `/register`, `/forgot-password` | Xác thực | 4 |

## Design tokens (dark)

| Token | Hex | Dùng cho |
|---|---|---|
| `bg` | `#0a0a0b` | nền trang |
| `panel` | `#131315` | card |
| `raised` | `#1c1c1f` | hover, track |
| `line` | `#2a2a2e` | viền |
| `ink` / `muted` / `faint` | `#f2f0ef` / `#a8a4a3` / `#8b8786` | chữ |
| `accent` | `#d92b16` | nút chính, mục đang chọn |
| `accent-ink` | `#ff6b57` | chữ đỏ trên nền tối |
| `ok` / `warn` / `hard` / `insane` | `#4fc38a` / `#e5a83b` / `#f07f3c` / `#b79bff` | Easy / Medium / Hard / Insane |

- Font: JetBrains Mono cho tiêu đề, số, badge; Be Vietnam Pro cho nội dung.
- Spacing theo bội số 4px; khoảng cách giữa các panel 16px. Radius 2–3px.
- Khung ngoặc bốn góc chỉ dùng cho một panel quan trọng nhất mỗi màn hình.

## Luồng dữ liệu

Component → `useTracker()` → `DataRepository` → localStorage. Module 4 thêm `SupabaseRepository` theo cùng interface.

## Database schema dự kiến (Supabase)

Mọi bảng có `user_id` và bật Row Level Security: người dùng chỉ đọc/ghi dòng của mình.

| Bảng | Cột chính |
|---|---|
| `profiles` | `id` (= `auth.users.id`), `display_name`, `weekly_goal`, `lab_goal`, `theme` |
| `modules` | `id`, `user_id`, `name`, `position` |
| `roadmap_items` | `id`, `user_id`, `module_id`, `title`, `done`, `position` |
| `labs` | `id`, `user_id`, `module_ids text[]`, `name`, `platform`, `url`, `difficulty`, `status`, `rating`, `tags text[]`, `created_at`, `updated_at`, `completed_at` |
| `lab_steps` | `id`, `user_id`, `lab_id`, `label`, `done`, `position` |
| `writeups` | `lab_id`, `user_id`, `content_md`, `updated_at` |
| `activity_days` | `user_id`, `day`, `count`; khóa chính (`user_id`, `day`) |

Ảnh write-up nằm trong Supabase Storage, đường dẫn `{user_id}/{lab_id}/...`.
