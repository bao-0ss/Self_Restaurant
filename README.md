# Self Restaurant MVP

Web self-ordering restaurant dùng **SvelteKit + TypeScript + Tailwind CSS**, **ASP.NET Core Web API .NET 10** và **SQL Server**.

## Phạm vi hiện tại

- Menu công khai theo chi nhánh
- Kiosk tại bàn: xem món, giỏ hàng, gửi đơn, theo dõi trạng thái và hóa đơn
- Bếp: xem hàng đợi, cập nhật trạng thái món, quản lý menu trong ngày
- Thu ngân: tra cứu bàn, thanh toán tiền mặt, tính tiền thừa
- Báo cáo doanh thu và món bán ra
- Điểm thưởng tối giản sau thanh toán

## Chạy demo / chấm bài (chỉ cần Docker)

Chỉ cần cài [Docker Desktop](https://www.docker.com/products/docker-desktop/), không cần Node.js, .NET hay SQL Server.

- **Cách 1:** nhấp đúp `start.bat` rồi chọn `[1] Khởi động demo`. Script tự mở Docker Desktop nếu nó chưa chạy và tự mở trình duyệt khi hệ thống đã sẵn sàng.
- **Cách 2:** chạy lệnh

  ```powershell
  docker compose up -d --build --wait
  ```

  sau đó mở http://localhost/index.

Lần chạy đầu sẽ tải image và build, mất khoảng 5–10 phút.

Mật khẩu SQL Server và khóa JWT được đọc từ file `.env` ở gốc dự án, không nằm trong mã nguồn:

- Trên Windows, `start.bat` tự tạo `.env` với mật khẩu ngẫu nhiên nếu chưa có.
- Chạy tay: tạo `.env` từ `.env.example` rồi đặt `MSSQL_SA_PASSWORD` và `JWT_KEY`. Nếu thiếu, Docker sẽ dừng và báo rõ biến còn thiếu.

```powershell
copy .env.example .env
```

| Việc cần làm | Lệnh |
|---|---|
| Dừng (giữ dữ liệu) | `docker compose down` |
| Xóa dữ liệu, seed lại từ đầu | `docker compose down -v` |
| Xem log | `docker compose logs -f` |

- Nếu cổng 80 đang bị chiếm: tạo file `.env` có dòng `HTTP_PORT=8080`, rồi mở http://localhost:8080.
- Điện thoại cùng mạng Wi-Fi có thể quét mã QR của bàn nếu bạn mở trang thu ngân bằng IP LAN của máy (ví dụ `http://192.168.1.10/cashier/tables`).
- Mỗi lần backend khởi động, nếu ngày hôm đó chưa có menu thì hệ thống tự tạo, nên kiosk không bị trống khi demo vào ngày khác.

## Yêu cầu

### Demo trên laptop (không cần Docker)

- Node.js 24+
- .NET SDK 10+
- SQL Server 2022 đang chạy local tại `localhost,1433`

### Đóng gói/deploy production

- Docker Desktop hoặc Docker Engine ở chế độ Linux containers
- Domain trỏ về máy deploy và firewall mở cổng 80/443

> Trên máy Windows này, `npm` shim có thể lỗi; dùng `npm.cmd`/`npx.cmd`.

## Cấu hình kết nối

- API HTTP dùng duy nhất `http://localhost:5119`.
- Frontend đặt `PUBLIC_API_BASE_URL=http://localhost:5119` (chỉ origin, không thêm `/api`).
- SQL Server dùng `localhost,1433`.
- Backend đọc duy nhất key `ConnectionStrings:DefaultConnection`.
- `backend/backend/appsettings.Connection.example.json` và `appsettings.Jwt.example.json` là file mẫu. Chép thành `appsettings.Connection.json` và `appsettings.Jwt.json` (bỏ `.example`) rồi điền giá trị thật; hai file thật này không được commit.
- Có thể override bằng biến môi trường `ConnectionStrings__DefaultConnection` hoặc User Secrets.
- JWT metadata nằm trong `backend/backend/appsettings.Jwt.json`; secret phải cung cấp bằng `Jwt__Key` qua User Secrets/environment.

Không commit `.env` hoặc connection string có mật khẩu thật.

## Chạy development bằng một lệnh

Yêu cầu: Node.js 24+, .NET SDK 10+ và SQL Server local đang chạy tại `localhost,1433`.

```powershell
npm install
npm run dev
```

`npm run dev` dành cho demo trên laptop và **không chạy Docker**. Script đọc mật khẩu từ file `.env` ở gốc dự án (tạo từ `.env.example`), nên cần làm trước:

```powershell
copy .env.example .env
```

Rồi sửa `MSSQL_SA_PASSWORD` cho khớp mật khẩu tài khoản `sa` của SQL Server local, và `JWT_KEY` thành một chuỗi dài ngẫu nhiên. Sau đó script sẽ:

1. Kiểm tra SQL Server local tại `localhost:1433`.
2. Chạy backend bằng `dotnet watch` tại `http://localhost:5119`.
3. Chờ `GET /health` phản hồi.
4. Chạy frontend Vite tại `http://127.0.0.1:5173`.

Nếu báo SQL Server chưa sẵn sàng, hãy khởi động SQL Server local trước rồi chạy lại. Nhấn `Ctrl+C` để dừng frontend/backend.

`start.bat` vẫn có thể dùng trên Windows và gọi cùng quy trình `npm run dev`. Docker chỉ cần khi build hoặc deploy production.

## Đóng gói production theo domain

Production dùng hai file độc lập:

- `compose.development.yaml`: cấu hình SQL Server tùy chọn cho development/Docker, không được `npm run dev` sử dụng.
- `compose.production.yaml`: chạy SQL Server, backend, frontend production và Caddy reverse proxy.

Tạo file cấu hình thật từ file mẫu:

```powershell
copy .env.production.example .env.production
```

Sau đó sửa các giá trị trong `.env.production`:

```env
APP_DOMAIN=restaurant.example.com
MSSQL_SA_PASSWORD=mat-khau-SQL-manh
JWT_KEY=chuoi-bi-mat-JWT-dai-va-ngau-nhien
```

Deploy:

```powershell
docker compose --env-file .env.production -f compose.production.yaml up -d --build
```

Caddy sẽ tự cấp HTTPS nếu DNS của `APP_DOMAIN` đã trỏ về máy chủ và firewall mở cổng `80`/`443`.

Xem log hoặc dừng production:

```powershell
docker compose --env-file .env.production -f compose.production.yaml logs -f
docker compose --env-file .env.production -f compose.production.yaml down
```

Không commit `.env.production`. Khi deploy trên Windows, cần bật Docker Desktop ở chế độ Linux containers. Trong production, trình duyệt gọi API cùng domain qua Caddy; không dùng hostname nội bộ Docker như `backend` từ frontend.

## Chạy thủ công không Docker

Nếu không muốn dùng script orchestration:

```powershell
$env:ASPNETCORE_ENVIRONMENT="Development"
$env:ASPNETCORE_URLS="http://localhost:5119"
$env:ConnectionStrings__DefaultConnection="Server=localhost,1433;Database=SelfRestaurant;User Id=sa;Password=<mat-khau-sa-cua-ban>;TrustServerCertificate=True;MultipleActiveResultSets=True;"
$env:Jwt__Key="<chuoi-bi-mat-JWT-dai-ngau-nhien>"

dotnet run --project backend/backend/backend.csproj --no-launch-profile --urls http://localhost:5119
npm.cmd --prefix frontend run dev -- --host 127.0.0.1
```

`compose.development.yaml` chỉ là cấu hình phụ nếu sau này muốn chạy riêng SQL Server bằng Docker; `npm run dev` không gọi file này.

## Tài khoản demo

Seed của backend tạo sẵn tài khoản demo:

- Bếp: `kitchen` / `Demo123!`
- Thu ngân: `cashier` / `Demo123!`
- Giám đốc: `manager` / `Demo123!`
- Thẻ thành viên: `MEMBER001`

Mã bàn mẫu: `A01`, `A02`, `A03` (seed tạo `A01` đến `A06`).

## Route chính

Khách hàng:

- `/index` — trang giới thiệu và menu công khai (`/` tự chuyển sang đây)
- `/kiosk/A01` — kiosk bàn A01 (đường dẫn trong mã QR của bàn)
- `/login` — đăng nhập nhân viên

Thu ngân (`cashier`):

- `/cashier/tables` — sơ đồ bàn đang sử dụng, mã QR từng bàn
- `/cashier` — tra cứu hóa đơn theo bàn, `/cashier/checkout` — thanh toán
- `/cashier/revenue` — doanh thu theo ngày và theo tháng

Đầu bếp (`kitchen`):

- `/kitchen` — hàng đợi món, `/kitchen/serving` — số lượng món cần phục vụ
- `/kitchen/inventory` — nguyên liệu trong ngày, trong kho, tồn kho, nhập kho
- `/kitchen/recipes` — món ăn và nguyên liệu cần dùng
- `/kitchen/menu-today` — menu hôm nay

Giám đốc (`manager`):

- `/admin/branches` — các chi nhánh, `/admin/branches/{id}` — bảng điều khiển từng chi nhánh
- `/admin/partners` — nhà cung cấp và đối tác
- `/admin/employees` — thông tin nhân viên
- `/reports` — báo cáo
- Giám đốc cũng truy cập được các trang thu ngân và bếp

Mọi nhân viên: `/profile` — hồ sơ, `/settings` — cài đặt.

Các trang nhân viên chỉ hiển thị phía trình duyệt và tự chuyển về `/login` khi chưa đăng nhập, hoặc về trang chính của vai trò khi mở trang không thuộc quyền. Kho, công thức, đối tác và hồ sơ nhân viên hiện dùng dữ liệu demo (`frontend/src/lib/staff-demo.ts`) vì CSDL chưa có các bảng này.

## Lưu ý an toàn

- Không commit `.env` hoặc connection string có mật khẩu thật.
- Chỉ backend truy cập SQL Server.
- Không đưa secret vào biến `PUBLIC_` của SvelteKit.
- Giá trong chi tiết đơn được lưu snapshot để hóa đơn cũ không đổi khi menu đổi.
