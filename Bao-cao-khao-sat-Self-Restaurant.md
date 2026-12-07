# BÁO CÁO KHẢO SÁT PHẦN MỀM SELF_RESTAURANT

**Ngày khảo sát:** 26/11/2026  
**Phạm vi:** Frontend SvelteKit, backend ASP.NET Core, database SQL Server, Docker/Compose, bảo mật, nghiệp vụ và khả năng vận hành.  
**Phương pháp:** Đọc mã nguồn/cấu hình, chạy build/type-check, chạy frontend, kiểm tra các route chính, thử khởi động backend và rà soát dependency. Không sửa mã nguồn trong quá trình khảo sát.

---

## 1. Tóm tắt điều hành

Self_Restaurant hiện đang ở trạng thái **MVP/demo**, chưa sẵn sàng để vận hành nhà hàng thật.

| Thành phần | Kết quả |
|---|---|
| Frontend SvelteKit | Build thành công và các route chính trả HTTP 200 |
| Backend ASP.NET Core | Build thành công nhưng không khởi động nếu thiếu SQL Server |
| Database | Có hai thiết kế hoàn toàn khác nhau, chưa thống nhất |
| Luồng gọi món/thanh toán | Có API thật nhưng còn lỗi nghiệp vụ và lỗi đồng thời |
| Kho, công thức, nhân viên, đối tác | Chủ yếu là dữ liệu demo phía frontend |
| Bảo mật | Có nhiều rủi ro nghiêm trọng nếu triển khai ngoài máy cá nhân |
| Kiểm thử | Không tìm thấy unit test, integration test hoặc E2E test |
| Production | Thiếu migration, backup, health check đúng, giám sát và tài khoản DB tối thiểu |

### Định hướng ưu tiên do chủ dự án yêu cầu

Dự án áp dụng nguyên tắc **UI-first / giao diện hiển thị trước logic**:

> Khi API chưa phản hồi, phản hồi lỗi hoặc database chưa sẵn sàng, trang vẫn phải hiển thị đầy đủ khung giao diện, bố cục, tiêu đề, vùng nội dung và các trạng thái thao tác cơ bản. Logic và dữ liệu thật được nạp sau, không được làm trang trắng.

Điều này không có nghĩa là che giấu lỗi. Giao diện cần hiển thị khung trước, sau đó biểu diễn rõ một trong các trạng thái: `loading`, `success`, `empty`, `error` hoặc `offline`.

### Đánh giá tổng thể

- **Demo giao diện:** ưu tiên cao nhất; khung giao diện phải hiển thị kể cả khi API chưa hoạt động.
- **MVP chức năng lõi:** có nền tảng.
- **Tính nhất quán dữ liệu:** rủi ro cao.
- **Bảo mật:** chưa đạt.
- **Triển khai production:** chưa nên thực hiện.

### Thứ tự ưu tiên công việc mới

1. **Hiển thị khung giao diện trước khi chờ API.** Không để API timeout hoặc lỗi khiến trang trắng.
2. Chuẩn hóa trạng thái `loading/error/empty/offline` trên từng màn hình.
3. Hiển thị dữ liệu mẫu hoặc placeholder có nhãn rõ ràng khi API chưa sẵn sàng; không được trình bày dữ liệu giả như dữ liệu thật.
4. Sau khi UI ổn định, kết nối logic/API vào từng vùng giao diện.
5. Tiếp theo mới xử lý database schema, bảo mật, thanh toán, concurrency và production.

Ba vấn đề kỹ thuật nền tảng vẫn cần xử lý sau lớp UI:

1. Thống nhất database schema và chuyển sang migrations.
2. Sửa bảo mật mặc định, bảo vệ kiosk và payment.
3. Sửa tính tiền và các lỗi đồng thời có thể gây sai dữ liệu.

### Nguyên tắc triển khai UI-first

Mỗi route nên được tổ chức theo thứ tự:

```text
1. Render shell/layout cố định ngay lập tức
2. Render skeleton hoặc placeholder theo đúng bố cục thật
3. Gọi API ở nền
4. Gắn dữ liệu thật vào các vùng đã có
5. Nếu lỗi: giữ nguyên shell và hiển thị error state + nút thử lại
6. Nếu rỗng: giữ nguyên shell và hiển thị empty state
```

Không nên dùng một điều kiện kiểu `if (data) render toàn bộ trang`, vì API lỗi hoặc chậm sẽ biến toàn bộ trang thành màn hình trắng.

### Tiêu chí UI-first

- Route mở được và có bố cục ngay cả khi backend tắt.
- API chậm không làm mất header, sidebar, card, bảng hoặc form.
- API lỗi có thông báo trong đúng vùng nội dung, không làm crash toàn trang.
- Dữ liệu placeholder/demo có nhãn `Dữ liệu mẫu` hoặc `Chưa kết nối API`.
- Nút thao tác được disable hoặc hiển thị trạng thái đang xử lý khi chưa có dữ liệu cần thiết.
- Khi API hồi phục, dữ liệu thật tự thay thế placeholder mà không cần tải lại toàn bộ trang.
- Không được cho phép thanh toán, gửi order hoặc thay đổi dữ liệu thật khi màn hình đang ở chế độ offline/demo.

---

## 2. Kết quả kiểm tra thực tế

### 2.1. Frontend

Đã kiểm tra các route chính:

- `/index`
- `/login`
- `/kiosk/A01`
- `/kiosk/A01/menu`
- `/kiosk/A01/cart`
- `/kiosk/A01/orders`
- `/kiosk/A01/bill`
- `/cashier`
- `/cashier/tables`
- `/kitchen`
- `/admin/branches`
- `/reports`
- `/settings`
- `/uiux/manager`

Các route đều trả HTTP `200`. Tuy nhiên, điều này chỉ chứng minh SvelteKit trả được HTML, không chứng minh các chức năng API bên trong hoạt động.

Kết quả kiểm tra mã:

- `npm run build`: thành công.
- `svelte-check`: 0 lỗi, 3 cảnh báo.
- Cảnh báo CSS selector không dùng tại `frontend/src/routes/uiux/cashier/+page.svelte:105-109`.
- Cảnh báo `baseUrl` đã deprecated tại `frontend/tsconfig.json:9`.

### 2.2. Backend

Backend build thành công nhưng chạy thực tế thất bại vì máy khảo sát không có SQL Server tại `localhost:1433`.

Lỗi xảy ra khi ứng dụng gọi `EnsureCreatedAsync()` trong `backend/backend/Data/DbSeeder.cs:9-17`.

Docker Desktop cũng không có Docker daemon đang chạy, nên chưa thể kiểm thử toàn bộ stack bằng Compose.

### 2.3. Dependency

- `npm audit --omit=dev`: không phát hiện lỗ hổng production frontend.
- NuGet phát hiện lỗ hổng trong package chuyển tiếp `System.Security.Cryptography.Pkcs 9.0.11`, gồm một cảnh báo mức High và một cảnh báo mức Moderate.

---

## 3. Các chức năng hiện đang có

### 3.1. Chức năng có API thật

Backend hiện triển khai:

- Đăng nhập nhân viên.
- Danh sách chi nhánh.
- Menu theo ngày.
- Kiosk xem trạng thái bàn.
- Kiosk gửi đơn.
- Kiosk xem các đơn hiện tại.
- Bếp xem hàng đợi món.
- Bếp cập nhật trạng thái món.
- Thu ngân xem bàn.
- Thu ngân xem hóa đơn.
- Thanh toán nội bộ.
- Tích điểm thành viên.
- Báo cáo doanh thu ngày/tháng.

Các controller chính:

- `backend/backend/Controllers/AuthController.cs`
- `backend/backend/Controllers/BranchesController.cs`
- `backend/backend/Controllers/KioskController.cs`
- `backend/backend/Controllers/KitchenController.cs`
- `backend/backend/Controllers/CashierController.cs`
- `backend/backend/Controllers/ReportsController.cs`

### 3.2. Chức năng mới chỉ là demo hoặc chưa hoàn chỉnh

Theo `README.md:171-181`, kho, công thức, đối tác và hồ sơ nhân viên hiện chưa có bảng tương ứng trong database.

Các chức năng chưa thực sự kết nối backend:

- Quản lý kho.
- Nhập kho.
- Xuất kho.
- Kiểm kê.
- Công thức món.
- Nhà cung cấp.
- Đối tác.
- Hồ sơ nhân viên.
- Quản lý nhân viên.
- Quản lý chi nhánh.
- Quản lý menu trong ngày.
- Đổi mật khẩu.
- Thông báo.
- Voucher.
- Đặt bàn.
- Hoàn tiền.
- Thanh toán trực tuyến.
- Phân công giao món.
- Ghi nhận sự cố giao món.
- Chấm công và ca làm.
- Audit log.

---

# 4. Các hạn chế nghiêm trọng

## P0-01 — Hai schema database hoàn toàn không tương thích

Đây là hạn chế lớn nhất của dự án.

Backend dùng Entity Framework với các entity như:

- `AppUsers`
- `Branches`
- `RestaurantTables`
- `DailyMenuItems`
- `DiningSessions`
- `Orders`
- `Payments`

Các entity này được khai báo trong `backend/backend/Data/AppDbContext.cs:11-31`.

Trong khi đó, file SQL lại tạo các bảng tiếng Việt khác hoàn toàn:

- `ChiNhanh`
- `BanAn`
- `TaiKhoan`
- `MenuTrongNgay`
- `DonHang`
- `ThanhToan`
- `NguyenLieu`
- `DoiTac`
- `Audit`
- và nhiều bảng khác.

Các bảng này nằm trong `database/self_restaurant.sql:11-409`.

Backend không chạy file SQL này. Khi khởi động, backend tự tạo database bằng `EnsureCreatedAsync()` trong `backend/backend/Data/DbSeeder.cs:9-17`.

### Hậu quả

- Database tạo từ file SQL không chạy được với backend hiện tại.
- Database do EF tự tạo không có đầy đủ nghiệp vụ trong file SQL.
- Các bảng kho, công thức, nhân sự, voucher, audit… chỉ tồn tại trên thiết kế, chưa tồn tại trong backend thực tế.
- Không thể nâng cấp database an toàn khi model thay đổi.
- Dữ liệu production có thể bị lệch giữa các phiên bản code.

### Hướng giải quyết

Chọn một schema duy nhất.

**Phương án khuyến nghị cho MVP hiện tại:**

1. Giữ model EF hiện tại.
2. Xóa việc sử dụng `EnsureCreatedAsync()`.
3. Tạo EF Core migrations.
4. Dùng `Database.Migrate()` hoặc một migration job riêng.
5. Đưa schema SQL cũ vào thư mục archive hoặc viết lại cho khớp EF.
6. Tạo test cho database mới và database nâng cấp từ phiên bản cũ.

Nếu mục tiêu là xây dựng hệ thống nhà hàng đầy đủ, cần chọn file SQL 33 bảng làm schema đích rồi viết lại backend để mapping đúng vào schema đó.

---

## P0-02 — Mật khẩu và secret mặc định có thể bị dùng trong deployment

Dự án đang chứa nhiều giá trị mặc định đã biết công khai:

- Mật khẩu tài khoản demo được seed trong `backend/backend/Data/DbSeeder.cs:35-44`.
- README công khai thông tin tài khoản demo tại `README.md:139-148`.
- Compose mặc định sử dụng mật khẩu SQL Server và JWT key cố định tại `compose.yaml:14-35`.
- Connection string mẫu chứa mật khẩu mặc định tại `backend/backend/appsettings.Connection.json:1-3`.
- JWT key mẫu nằm tại `backend/backend/appsettings.Jwt.json:1-6`.

### Hậu quả

Nếu stack mặc định được mở trong mạng LAN hoặc Internet:

- Người khác có thể đăng nhập bằng tài khoản demo.
- Người biết JWT key có thể tự tạo token hợp lệ.
- Tài khoản backend kết nối database bằng `sa`.
- Toàn bộ dữ liệu có thể bị truy cập hoặc sửa.

JWT key mặc định còn vượt qua kiểm tra độ dài tối thiểu, nên hệ thống không nhất thiết tự phát hiện đó là secret mẫu.

### Hướng giải quyết

- Không seed tài khoản demo trong production.
- Tạo tài khoản quản trị bằng quy trình bootstrap một lần.
- Bắt buộc đổi mật khẩu khi đăng nhập lần đầu.
- Fail fast nếu `JWT_KEY`, password SQL hoặc domain vẫn là placeholder.
- Xóa fallback secret trong `compose.yaml`.
- Dùng secret manager hoặc Docker secrets.
- Rotate lại toàn bộ secret nếu stack từng được triển khai thật.
- Không dùng `sa` cho ứng dụng.

---

## P0-03 — Số tiền hiển thị cho khách khác số tiền thực tế thu

Frontend hiển thị phí phục vụ 5% trong `frontend/src/routes/kiosk/[tableCode]/cart/cart.svelte:90-95`.

Frontend hiển thị:

- Tạm tính.
- Phí phục vụ 5%.
- Tổng cộng = tạm tính × 1.05.

Nhưng backend chỉ tính tổng bằng giá món tại `backend/backend/Services/RestaurantService.cs:181-198`.

Frontend adapter cũng luôn gán `serviceCharge = 0` tại `frontend/src/lib/api/adapters.ts:124-134`.

### Hậu quả

Khách có thể thấy tổng tiền khác với số tiền thu ngân thực sự yêu cầu.

Ví dụ:

- Giỏ hàng hiển thị `105.000₫`.
- Hóa đơn backend chỉ có `100.000₫`.
- Báo cáo doanh thu cũng chỉ ghi nhận `100.000₫`.

### Hướng giải quyết

Chọn một chính sách duy nhất:

- Nếu nhà hàng không thu phí phục vụ: xóa toàn bộ dòng phí 5% khỏi frontend.
- Nếu có thu phí: lưu `Subtotal`, `ServiceCharge`, `Discount`, `Tax`, `Total` ở backend và tính lại toàn bộ ở server.
- Không tin tổng tiền do frontend gửi lên.
- Tạo test xác nhận tổng tiền trên menu, giỏ hàng, hóa đơn, thanh toán và báo cáo luôn giống nhau.

---

## P1-04 — Kiosk chỉ được bảo vệ bằng mã bàn dễ đoán

Các endpoint kiosk không yêu cầu đăng nhập trong `backend/backend/Controllers/KioskController.cs:7-47`.

Mã bàn được seed theo dạng `A01`, `A02`, … tại `backend/backend/Data/DbSeeder.cs:26-27`.

Backend tìm bàn hoặc phiên chỉ bằng `tableCode` tại `backend/backend/Services/RestaurantService.cs:38-58` và `:128-162`.

### Hậu quả

Người dùng chỉ cần đoán URL như `/kiosk/A01` hoặc `/kiosk/A02` là có thể:

- Xem đơn hàng hiện tại của bàn khác.
- Xem món, số lượng và tổng tiền.
- Gửi món vào bàn khác.
- Gây nhiễu hoặc spam đơn hàng.

### Hướng giải quyết

- QR phải chứa token ngẫu nhiên có entropy cao, không chỉ chứa `A01`.
- Token phải gắn với bàn và phiên ăn hiện tại.
- Token được rotate sau khi thanh toán hoặc đóng phiên.
- Không trả `SessionCode` nếu không có capability token hợp lệ.
- Rate limit các endpoint kiosk.
- Thêm test xác minh bàn A01 không thể đọc hoặc ghi dữ liệu bàn A02.

---

## P1-05 — Có thể bán vượt tồn kho khi nhiều khách đặt cùng lúc

Backend kiểm tra tồn kho trước tại `backend/backend/Services/RestaurantService.cs:143-157`, sau đó mới giảm số lượng và lưu tại `:181-198`.

Giữa hai bước này không có transaction, row version hoặc câu lệnh update nguyên tử. `AppDbContext.cs:33-55` cũng chưa cấu hình concurrency token.

### Tình huống lỗi

- Tồn kho còn 1 phần.
- Hai khách cùng gửi yêu cầu số lượng 1.
- Cả hai request đều đọc thấy còn 1.
- Cả hai đều được chấp nhận.
- Tồn kho có thể thành âm hoặc bị ghi đè mất dữ liệu.

### Hướng giải quyết

Dùng một trong các cơ chế:

- `rowversion` và optimistic concurrency.
- Câu lệnh atomic giảm tồn kho có điều kiện `QuantityAvailable >= @quantity`.
- Transaction bao gồm giảm tồn kho, tạo order và tạo session.
- Nếu xảy ra conflict thì trả lỗi “món vừa hết” và yêu cầu tải lại menu.

---

## P1-06 — Có thể tạo nhiều phiên ăn cho cùng một bàn

Backend tìm phiên chưa thanh toán rồi tạo mới nếu không tìm thấy tại `backend/backend/Services/RestaurantService.cs:159-171`.

Không có unique constraint cho một phiên active duy nhất trên mỗi bàn.

### Hậu quả

Hai request đồng thời có thể:

- Cùng thấy bàn chưa có session.
- Cùng tạo session mới.
- Chia đơn vào hai phiên khác nhau.
- Làm hóa đơn sai.
- Khi gọi `SingleOrDefaultAsync`, backend có thể lỗi 500 vì có nhiều bản ghi phù hợp.

### Hướng giải quyết

- Tạo filtered unique index cho session chưa thanh toán.
- Dùng lock hoặc isolation level phù hợp khi tạo session.
- Xử lý lỗi unique constraint bằng retry.
- Tạo test concurrency cho nhiều request đồng thời trên cùng một bàn.

---

## P1-07 — Thanh toán không có idempotency và có race condition

Payment mở transaction nhưng chỉ đọc phiên bằng điều kiện `!x.IsPaid` tại `backend/backend/Controllers/CashierController.cs:83-119`.

Không có:

- Idempotency key.
- Unique payment per session.
- Row version.
- Lock bản ghi phiên.
- Cơ chế chống double-click hoặc retry từ client.

### Hậu quả

Nếu thu ngân bấm hai lần hoặc mạng retry:

- Có thể tạo hai payment.
- Có thể đóng phiên hai lần.
- Có thể cộng điểm hai lần.
- Báo cáo số hóa đơn bị tăng sai.

### Hướng giải quyết

- Client gửi `Idempotency-Key`.
- Database tạo unique index trên key.
- Mỗi session chỉ được có một payment thành công.
- Dùng `Serializable`, `UPDLOCK` hoặc optimistic concurrency.
- Tách settlement ledger khỏi trạng thái đơn hàng.
- Viết test gửi đồng thời nhiều payment request.

---

## P1-08 — Cho phép thanh toán Card nhưng không có cổng thanh toán

Enum backend cho phép `Cash` và `Card` tại `backend/backend/Models/Enum.cs:3-5`.

Nhưng `CashierController` chỉ ghi payment thành công nội bộ, không gọi ngân hàng, ví điện tử hoặc payment gateway.

### Hậu quả

Một request có `Method = Card` có thể được ghi nhận là đã thanh toán dù chưa có giao dịch thực tế.

### Hướng giải quyết

- Tạm thời chỉ cho phép `Cash`.
- Hoặc tích hợp gateway thật.
- Payment phải có trạng thái `Pending`, `Succeeded`, `Failed`, `Refunded`.
- Lưu mã giao dịch của gateway.
- Chỉ đóng phiên khi gateway trả trạng thái thành công.

---

## P1-09 — Hủy món không làm thay đổi hóa đơn và tồn kho

Bếp có thể cập nhật trực tiếp trạng thái món tại `backend/backend/Controllers/KitchenController.cs:32-60`.

Nhưng tổng đơn đã được tính trước và không có quy trình:

- Hủy một phần số lượng.
- Hoàn tồn kho.
- Hoàn tiền.
- Ghi nhận lý do.
- Phê duyệt hủy.
- Điều chỉnh hóa đơn trước thanh toán.

### Hậu quả

- Món đã hủy vẫn có thể bị tính tiền.
- Món bị hủy vẫn có thể xuất hiện trong báo cáo bán ra.
- Tồn kho không được hoàn lại.
- Nhân viên có thể chuyển trạng thái bất kỳ.

### Hướng giải quyết

Thiết kế state machine rõ ràng:

```text
Submitted -> Preparing -> Ready -> Served
Submitted/Preparing -> Cancelled
```

Mỗi chuyển trạng thái cần:

- Kiểm tra trạng thái trước đó.
- Kiểm tra quyền.
- Ghi lịch sử thay đổi.
- Cập nhật tồn kho/hóa đơn nếu phù hợp.
- Có quy trình refund nếu món đã thanh toán.

---

## P1-10 — Hỗ trợ nhiều chi nhánh chưa thực sự hoạt động

Frontend luôn gọi menu với branch mặc định là `1` tại `frontend/src/lib/api/public.ts:5-12`.

Kiosk cũng gọi `getMenu()` mà không truyền branch tại `frontend/src/routes/kiosk/[tableCode]/kiosk.svelte:15-23`.

Trong khi backend tạo order dựa trên branch của table.

### Hậu quả

- Bàn ở chi nhánh 2 có thể hiển thị menu chi nhánh 1.
- Món hiển thị có thể bị backend từ chối khi gửi order.
- Mã bàn trùng giữa chi nhánh có thể gây nhầm dữ liệu.
- Các chi nhánh 2 và 3 hiện chủ yếu là dữ liệu demo.

### Hướng giải quyết

- QR phải chứa `branchId` và token bàn.
- API menu phải nhận branch/table context.
- Chọn chính sách mã bàn: unique toàn hệ thống hoặc luôn yêu cầu `branchId + tableCode`.
- Kiểm tra `MenuItem.BranchId == Table.BranchId`.
- Tạo test cross-branch.

---

## P1-11 — Các màn hình nghiệp vụ đang hiển thị dữ liệu giả

File `frontend/src/lib/staff-demo.ts:1-5` xác nhận dữ liệu demo được dùng cho kho, công thức, đối tác và hồ sơ nhân viên.

Các màn hình này có thể nhìn giống hệ thống thật nhưng không lưu vào database:

- Kho: dữ liệu demo và thay đổi chỉ nằm trong state của trình duyệt.
- Nhập kho: reload trang là mất dữ liệu.
- Công thức: chỉ đọc từ mảng tĩnh.
- Đối tác: chỉ đọc từ mảng tĩnh.
- Nhân viên: chỉ đọc từ mảng tĩnh.
- Hồ sơ: lấy thông tin từ dữ liệu demo.

### Hướng giải quyết

Bổ sung đầy đủ module backend:

- `Ingredients`
- `Recipes`
- `RecipeLines`
- `StockReceipts`
- `StockIssues`
- `StockCounts`
- `Suppliers`
- `Employees`
- `Shifts`
- `AuditLogs`

Sau đó thay thế hoàn toàn các import từ `staff-demo.ts` bằng API thật.

---

## P1-12 — Fallback demo có thể làm người dùng tưởng dữ liệu giả là dữ liệu thật

Nhiều trang khởi tạo bằng dữ liệu demo trước khi gọi API, ví dụ kiosk menu, kiosk orders, bill, thu ngân, kitchen và báo cáo.

Trong khi đó, `isDemoMode` bị hard-code là `false` tại `frontend/src/lib/config.ts:3-10`, nên AppShell vẫn hiển thị “API đang hoạt động” tại `frontend/src/lib/components/AppShell.svelte:98-106`.

### Hậu quả

Khi backend mất kết nối:

- Màn hình có thể hiển thị đơn giả.
- Báo cáo có thể hiển thị doanh thu giả.
- Thu ngân có thể thấy hóa đơn mẫu.
- Người dùng không biết hệ thống đang lỗi.

### Hướng giải quyết

Trong production:

- Không fallback sang dữ liệu demo.
- Chỉ dùng skeleton/loading trong lúc chờ API.
- Nếu API lỗi, hiển thị lỗi rõ ràng.
- Nếu cần demo mode, bật bằng biến môi trường rõ ràng.
- Hiển thị banner “Dữ liệu demo” trên mọi màn hình demo.
- Tách hẳn build demo và build production.

---

# 5. Hạn chế về bảo mật

## P1-13 — JWT được lưu trong localStorage

Token được lưu tại `frontend/src/lib/auth/session.ts:3-33`.

### Rủi ro

Nếu ứng dụng có XSS, token có thể bị đọc và gửi ra ngoài. Ngoài ra, không có:

- Refresh token rotation.
- Token revoke.
- Security stamp.
- Logout server-side.
- Kiểm tra user còn active sau khi token được cấp.

JWT có thời hạn tối đa 8 giờ tại `backend/backend/appsettings.Jwt.json:3-6`.

### Hướng giải quyết

- Ưu tiên HttpOnly, Secure, SameSite cookie.
- Dùng access token ngắn hạn.
- Dùng refresh token có rotation.
- Lưu token version/security stamp trong user.
- Mỗi request quan trọng kiểm tra user còn active.
- Thu hồi token khi đổi role, chi nhánh hoặc khóa tài khoản.

## P1-14 — Không có rate limit hoặc lockout đăng nhập

Login chỉ tìm user và kiểm tra password tại `backend/backend/Controllers/AuthController.cs:14-45`.

Không có:

- Giới hạn số lần đăng nhập.
- Khóa tài khoản tạm thời.
- Backoff.
- Audit đăng nhập thất bại.
- Cảnh báo brute force.
- CAPTCHA cho hành vi bất thường.

### Hướng giải quyết

- Dùng ASP.NET Core Rate Limiting.
- Khóa tài khoản sau nhiều lần thất bại.
- Ghi log theo username, IP, user-agent.
- Không hiển thị thông báo khác nhau giữa user không tồn tại và sai mật khẩu.
- Bắt buộc mật khẩu riêng cho từng môi trường.

## P1-15 — Token không bị vô hiệu hóa ngay khi tài khoản bị khóa

JWT tự chứa role và branch. Backend chỉ kiểm tra `IsActive` tại thời điểm login; các request sau đó chủ yếu xác thực chữ ký token.

### Hậu quả

Nhân viên bị khóa hoặc chuyển chi nhánh vẫn có thể dùng token cũ trong thời gian còn hiệu lực.

### Hướng giải quyết

- Kiểm tra user hiện tại trong middleware cho các endpoint nhạy cảm.
- Dùng `TokenVersion` hoặc `SecurityStamp`.
- Token ngắn hạn hơn.
- Revoke refresh token khi thay đổi trạng thái nhân viên.

## P1-16 — Chạy HTTP plaintext trong stack mặc định

Compose mặc định chỉ publish HTTP port 80 tại `compose.yaml:65-73`.

Caddy mặc định dùng `:80` tại `Caddyfile:1-14`.

README còn hướng dẫn truy cập từ điện thoại trong cùng mạng LAN.

### Hậu quả

Trong LAN, người khác có thể nghe trộm username/password, JWT, nội dung order và dữ liệu thanh toán.

### Hướng giải quyết

- Demo mặc định chỉ bind `127.0.0.1`.
- Production bắt buộc HTTPS.
- Redirect HTTP sang HTTPS.
- Bật HSTS.
- Không cho phép HTTP origin trong production nếu không cần.

## P1-17 — Backend chạy bằng tài khoản SQL `sa`

Production connection string sử dụng user `sa` tại `compose.production.yaml:22-29`.

### Hướng giải quyết

Tạo login SQL riêng cho ứng dụng, database user riêng và chỉ cấp quyền cần thiết. Giữ `sa` cho quản trị, không đưa vào connection string ứng dụng.

## P2-18 — Thiếu giới hạn và validation đầu vào

DTO hiện chủ yếu là record đơn giản, không có validation rõ ràng tại `backend/backend/Dtos/Dtos.cs:5-24`.

Các giới hạn còn thiếu:

- Độ dài username/password.
- Độ dài table code.
- Độ dài loyalty card.
- Số dòng tối đa trong order.
- Số lượng tối đa mỗi món.
- Tổng tiền tối đa.
- Kích thước request body.
- Giới hạn tần suất gọi API.
- Trạng thái chuyển đổi hợp lệ.

### Hướng giải quyết

- Dùng DataAnnotations hoặc FluentValidation.
- Giới hạn request body.
- Giới hạn số món và số lượng.
- Canonicalize mã bàn, username, loyalty card.
- Validate enum và state transition.
- Thêm rate limit cho kiosk và payment.

## P2-19 — Chưa có audit log

File SQL có bảng `Audit` tại `database/self_restaurant.sql:285-295`, nhưng EF model và controller không sử dụng bảng này.

### Hậu quả

Không biết ai đổi trạng thái món, hủy món, thanh toán, chỉnh giá, thay đổi nhân viên hoặc nhập/xuất kho.

### Hướng giải quyết

Tạo audit middleware hoặc application service ghi user ID, IP, hành động, entity, record ID, giá trị trước/sau và timestamp UTC.

---

# 6. Hạn chế về nghiệp vụ và tính đúng đắn dữ liệu

## P2-20 — Báo cáo doanh thu có thể không khớp

Báo cáo doanh thu lấy payment theo thời điểm thanh toán tại `backend/backend/Controllers/ReportsController.cs:34-40`.

Nhưng danh sách món lại lấy theo thời điểm tạo order tại `:42-60`.

### Hậu quả

Nếu order tạo cuối ngày nhưng thanh toán sang ngày sau:

- Doanh thu nằm ở ngày sau.
- Món bán ra nằm ở ngày trước.

Ngoài ra, món bị hủy vẫn có thể được tính; multiple payment có thể làm tăng số hóa đơn; monthly report đang đếm payment chứ không phải settlement order.

### Hướng giải quyết

Tạo một settlement ledger bất biến với business date, payment date, order/session ID, subtotal, discount, service charge, tax, refund và net revenue. Báo cáo phải lấy từ ledger này.

## P2-21 — Dùng UTC làm ngày kinh doanh

Backend dùng `DateOnly.FromDateTime(DateTime.UtcNow)` ở nhiều nơi như menu, báo cáo và seed dữ liệu.

Ví dụ:

- `backend/backend/Controllers/BranchesController.cs:27-42`
- `backend/backend/Controllers/ReportsController.cs:29-39`
- `backend/backend/Data/DbSeeder.cs:53-78`

### Hậu quả

Nhà hàng ở Việt Nam có thể chuyển ngày menu lúc 07:00 sáng theo UTC, thay vì 00:00 giờ Việt Nam.

### Hướng giải quyết

- Cấu hình timezone nghiệp vụ, ví dụ `Asia/Ho_Chi_Minh`.
- Lưu timestamp dưới dạng UTC.
- Tính ngày menu/báo cáo theo timezone của chi nhánh.
- Không dùng `DateTime.Now` hoặc UTC trực tiếp trong nghiệp vụ ngày.

## P2-22 — Báo cáo gọi “số khách” nhưng thực tế là số món

Adapter ánh xạ `itemsSold` thành `guests` tại `frontend/src/lib/api/adapters.ts:95-108`.

Frontend sau đó hiển thị là “Lượt khách” tại `frontend/src/routes/reports/reports.svelte:35-39`.

### Hướng giải quyết

Tách rõ `ItemsSold`, `GuestCount`, `Orders`, `Sessions`, `AverageOrderValue`. Nếu chưa có dữ liệu khách, không hiển thị chỉ số “lượt khách”.

## P2-23 — Biểu đồ doanh thu theo giờ chưa có dữ liệu thật

Adapter luôn trả `hourly: []` tại `frontend/src/lib/api/adapters.ts:95-108`, trong khi trang báo cáo vẫn hiển thị khu vực “Doanh thu theo giờ” tại `frontend/src/routes/reports/reports.svelte:48-63`.

### Hướng giải quyết

Bổ sung API hourly aggregation hoặc ẩn biểu đồ khi chưa có dữ liệu. Không để giao diện tạo cảm giác tính năng đã hoàn thiện.

## P2-24 — Hủy hoặc thanh toán không có quy trình hoàn tiền và điều chỉnh

Database/backend chưa có workflow hoàn tiền đầy đủ. File SQL có trạng thái refund nhưng backend EF không có model tương ứng.

### Hướng giải quyết

Bổ sung refund record, refund reason, người phê duyệt, original payment ID, amount refunded, trạng thái refund và điều chỉnh loyalty points sau refund.

---

# 7. Hạn chế frontend và trải nghiệm người dùng

## P2-25 — Một số màn hình không có trạng thái loading/error rõ ràng

Nhiều component gọi API bằng `.then()` nhưng không có `.catch()` hoặc hiển thị lỗi, ví dụ:

- `frontend/src/routes/index/home.svelte:18-26`
- `frontend/src/routes/kiosk/[tableCode]/kiosk.svelte:15-23`
- `frontend/src/routes/kiosk/[tableCode]/menu/menu.svelte:21-23`
- `frontend/src/routes/kiosk/[tableCode]/orders/orders.svelte:27-34`

### Hậu quả

- API lỗi nhưng giao diện vẫn hiển thị dữ liệu cũ/demo.
- Người dùng không biết request thất bại.
- Polling có thể lỗi âm thầm.
- Không có nút retry phù hợp.

### Hướng giải quyết theo UI-first

Chuẩn hóa trạng thái mỗi màn hình: `shell`, `loading`, `success`, `empty`, `error`, `offline`.

Quy tắc bắt buộc:

1. Render `AppShell`, header, sidebar, tiêu đề, card, bảng hoặc form trước khi gọi API.
2. Trong lúc chờ API, hiển thị skeleton/placeholder đúng kích thước của giao diện thật.
3. Nếu API trả lỗi hoặc timeout, giữ nguyên khung giao diện và thay vùng dữ liệu bằng error state có nút `Thử lại`.
4. Nếu API trả danh sách rỗng, giữ nguyên khung và hiển thị empty state.
5. Dữ liệu demo chỉ được dùng để lấp placeholder khi có nhãn rõ ràng `Dữ liệu mẫu`/`Chưa kết nối API`; không được dùng dữ liệu demo để thực hiện thanh toán, gửi order hoặc cập nhật dữ liệu thật.
6. Khi API hồi phục, thay placeholder bằng dữ liệu thật mà không cần tải lại toàn bộ trang.

Không dùng điều kiện kiểu `if (data) render toàn bộ trang`, vì API chậm/lỗi sẽ biến toàn bộ route thành màn hình trắng.

## P2-26 — Trang báo cáo chính không tải lại khi đổi ngày

Trang `frontend/src/routes/reports/reports.svelte:9-20` dùng biến `loaded` để chỉ gọi API một lần, nhưng người dùng vẫn có thể đổi ngày trên input.

### Hậu quả

Người dùng chọn ngày khác nhưng dữ liệu báo cáo có thể vẫn là ngày cũ.

### Hướng giải quyết

Cho effect phụ thuộc trực tiếp vào `date`, hoặc tách hàm `loadReport(date)` và gọi lại mỗi khi ngày thay đổi.

## P2-27 — Kitchen cập nhật trạng thái lạc quan nhưng không rollback khi API lỗi

Frontend đổi trạng thái item trước khi API trả kết quả tại `frontend/src/routes/kitchen/kitchen.svelte:21-29`.

Nếu request thất bại, giao diện vẫn giữ trạng thái mới cho tới lần polling sau.

### Hướng giải quyết

Hiển thị trạng thái `saving`, chỉ cập nhật UI sau khi server xác nhận hoặc rollback khi thất bại, khóa nút trong lúc request và hiển thị lỗi cụ thể.

## P2-28 — Polling cố định 5 giây, không có real-time hoặc backoff

Các màn hình kiosk, bếp và bàn gọi API mỗi 5 giây:

- `frontend/src/routes/kiosk/[tableCode]/orders/orders.svelte:27-34`
- `frontend/src/routes/kitchen/kitchen.svelte:12-18`
- `frontend/src/routes/cashier/tables/tables.svelte:33-37`

### Hậu quả

- Nhiều bàn tạo nhiều request định kỳ.
- Có thể xảy ra request chồng lấn.
- Dữ liệu có thể cập nhật theo thứ tự cũ.
- Backend phải tải lại toàn bộ đơn/session nhiều lần.
- Không phù hợp khi có nhiều chi nhánh.

### Hướng giải quyết

MVP nhỏ có thể giữ polling nhưng thêm AbortController, timeout và backoff. Khi mở rộng, dùng SignalR hoặc Server-Sent Events, chỉ gửi phần thay đổi và dùng cache/ETag.

## P2-29 — Giỏ hàng chỉ lưu trong localStorage

Các file như `frontend/src/routes/kiosk/[tableCode]/cart/cart.svelte:15-27` lưu giỏ hàng bằng key `cart_A01`.

### Hạn chế

- Đổi thiết bị là mất giỏ hàng.
- Hai người cùng bàn không đồng bộ giỏ hàng.
- Hai tab có thể ghi đè nhau.
- Người dùng có thể sửa số lượng bằng DevTools.
- Giá trong localStorage có thể cũ.

Backend vẫn cần kiểm tra lại giá và tồn kho; frontend nên cập nhật lại menu sau lỗi.

## P2-30 — “Đặt bàn” thực tế chỉ mở kiosk bàn A01

Header ghi “Đặt Bàn” nhưng link đến kiosk tại `frontend/src/lib/components/Header.svelte:25-47`.

Không có module đặt bàn thật: không chọn thời gian, số khách, thông tin khách, xác nhận hoặc quản lý đặt chỗ.

### Hướng giải quyết

Đổi nhãn thành “Gọi món tại bàn”, hoặc triển khai module reservation thực sự.

## P2-31 — Thông báo là dữ liệu tĩnh

`NotificationBell` chứa nội dung cố định tại `frontend/src/lib/components/NotificationBell.svelte:8-36`.

Không có API hoặc WebSocket cho notification.

### Hướng giải quyết

Gắn notification vào order/session thật, tạo bảng notification hoặc event stream, đánh dấu đã đọc trên server và không hiển thị thông báo mẫu trong production.

## P2-32 — Đổi mật khẩu chỉ kiểm tra cục bộ, không lưu thật

Settings chỉ kiểm tra chuỗi password ở frontend tại `frontend/src/routes/settings/settings.svelte:27-43`, sau đó thông báo rằng hệ thống chưa có API đổi mật khẩu.

### Hướng giải quyết

Tạo `POST /api/auth/change-password`, kiểm tra password hiện tại, hash password mới, revoke token cũ, ghi audit log và không trả password/hash ra client.

## P2-33 — UIUX prototype và ứng dụng thật đang tồn tại song song

Dự án có các route `/uiux/*` dùng dữ liệu tĩnh, song song với các route vận hành thật.

### Hậu quả

- Có thể nhầm prototype là chức năng thật.
- Có hai bộ giao diện cần bảo trì.
- Prototype không phản ánh quyền truy cập thật.
- Dữ liệu giữa hai khu vực không đồng nhất.

### Hướng giải quyết

Đưa prototype ra khỏi production build hoặc gắn rõ nhãn “Prototype”; chỉ giữ một route chính cho mỗi nghiệp vụ.

## P2-34 — Dữ liệu quảng bá đang hard-code

Trang chủ có các thông tin như `4.9/5`, `2.4k đánh giá`, `15 phút` tại `frontend/src/routes/index/home.svelte:55-64` nhưng không có API hoặc nguồn dữ liệu xác thực.

### Hướng giải quyết

Xóa nếu chưa có dữ liệu thật, đánh dấu là nội dung mẫu hoặc lấy từ CMS/backend khi production.

---

# 8. Hạn chế backend, hiệu năng và vận hành

## P2-35 — Query tải quá nhiều dữ liệu vào memory

Ví dụ màn hình bàn tải toàn bộ session chưa thanh toán kèm orders và items tại `backend/backend/Controllers/CashierController.cs:16-55`.

Báo cáo ngày cũng tải nhiều payment/order item rồi mới group trong C# tại `backend/backend/Controllers/ReportsController.cs:34-60`.

### Hướng giải quyết

- Projection trực tiếp bằng `.Select()`.
- Grouping ở database.
- Phân trang.
- Chỉ tải các trường cần thiết.
- Thêm index theo branch, trạng thái và ngày.
- Cache menu và dữ liệu ít thay đổi.

## P2-36 — Không có transaction khi tạo order

Payment có transaction nhưng tạo order và giảm tồn kho thì không có transaction riêng tại `backend/backend/Services/RestaurantService.cs:128-198`.

### Hướng giải quyết

Dùng transaction cho toàn bộ quy trình: lock/check stock, create/load session, create order, create order items, decrement stock và commit.

## P2-37 — Seed dữ liệu không an toàn khi chạy nhiều instance

Seed kiểm tra tồn tại rồi insert, không có distributed lock tại `backend/backend/Data/DbSeeder.cs:21-78`.

Menu hôm nay được kiểm tra ở cấp toàn database tại `:53-57`; nếu một chi nhánh đã có menu, backend có thể bỏ qua việc tạo menu cho chi nhánh khác.

### Hướng giải quyết

- Seed/migration chạy bằng job riêng.
- Không seed trong mỗi app instance.
- Thêm unique constraints.
- Seed theo từng branch.
- Có migration lock.

## P2-38 — Production health check sai

Production backend healthcheck chỉ chạy `dotnet --info` tại `compose.production.yaml:35-39`.

Lệnh này có thể thành công dù API không listen, database không kết nối được, schema chưa migrate hoặc API trả 500.

Trong khi endpoint health thật kiểm tra database tại `backend/backend/Program.cs:81-84`, nhưng production compose không gọi endpoint này.

### Hướng giải quyết

Dùng HTTP healthcheck tới `GET http://127.0.0.1:8080/health`. Tách liveness, readiness và migration readiness.

## P2-39 — Không có backup và restore

Production chỉ có persistent volume tại `compose.production.yaml:79-82`. Persistent volume không phải backup.

### Hướng giải quyết

- Backup SQL Server tự động.
- Lưu backup ở storage khác.
- Mã hóa backup.
- Kiểm tra restore định kỳ.
- Có RPO/RTO rõ ràng.
- Không dùng `docker compose down -v` trong production.

## P2-40 — Dùng SQL Server Developer trong production

Production compose dùng `MSSQL_PID: Developer` tại `compose.production.yaml:3-8`.

### Hướng giải quyết

Chọn SQL Server edition phù hợp license, ví dụ Standard/Web tùy môi trường, và xác định rõ mô hình license trước khi triển khai thương mại.

## P2-41 — Chưa có resource limit, log rotation và monitoring

Compose chưa đặt CPU limit, memory limit, log rotation, alert, metrics, distributed tracing hoặc error tracking.

### Hướng giải quyết

Bổ sung Docker resource limits, log rotation, structured logging, OpenTelemetry, health monitoring và alert khi backend, SQL hoặc disk lỗi.

## P2-42 — Image Docker chưa pin digest

Các image dùng tag tương đối rộng như:

- `mcr.microsoft.com/mssql/server:2022-latest`
- `caddy:2-alpine`
- `node:24-alpine`
- `.NET 10.0`

### Hướng giải quyết

Pin version cụ thể, tốt hơn là pin image digest, quét image trong CI và có quy trình cập nhật dependency định kỳ.

---

# 9. Chất lượng mã và quy trình phát triển

## P2-43 — Không có test tự động

Không tìm thấy:

- Unit test.
- Integration test.
- API contract test.
- Playwright test.
- Vitest/Jest test.
- Test concurrency.
- Test migration.
- CI workflow.

### Bộ test tối thiểu cần bổ sung

1. Login đúng/sai.
2. Role không đủ quyền.
3. Bàn không tồn tại.
4. Gọi món hết hàng.
5. Hai khách đặt cùng món cuối.
6. Hai payment đồng thời.
7. Một bàn không tạo hai session.
8. Cross-branch isolation.
9. Hủy món và tính tiền.
10. Refund và loyalty.
11. Mốc ngày UTC/Vietnam.
12. API lỗi không hiển thị dữ liệu demo.
13. Migration database mới.
14. Migration database cũ.

## P2-44 — Không có version API

Frontend tự định nghĩa interface TypeScript thủ công trong `frontend/src/lib/types.ts`, còn backend DTO nằm trong `backend/backend/Dtos/Dtos.cs`.

### Hậu quả

Backend đổi field nhưng frontend vẫn build thành công nếu kiểu dữ liệu không được đồng bộ tự động.

### Hướng giải quyết

- Sinh OpenAPI schema.
- Sinh TypeScript client.
- Version endpoint khi có breaking change.
- Có contract test giữa frontend/backend.

## P3-45 — Code backend đang trộn nhiều trách nhiệm

Một số controller vừa đọc database, tính nghiệp vụ, tạo payment, tích điểm, cập nhật trạng thái và xử lý response. Ví dụ `backend/backend/Controllers/CashierController.cs:73-151`.

### Hướng giải quyết

Tách thành các application service:

```text
OrderService
InventoryService
PaymentService
LoyaltyService
ReportingService
```

Controller chỉ nên nhận request, gọi service và trả response.

---

# 10. Kiến trúc nên hướng tới

## 10.1. Backend

Một modular monolith là phù hợp hơn microservice ở giai đoạn này:

```text
API
 ├── Auth
 ├── Kiosk
 ├── Orders
 ├── Kitchen
 ├── Payments
 ├── Loyalty
 ├── Inventory
 ├── Staff
 └── Reports

Application Services
Domain Rules
EF Core Infrastructure
SQL Server
```

## 10.2. Database

Chọn một schema duy nhất và bổ sung:

- Migration history.
- Unique active session per table.
- Rowversion.
- Idempotency key.
- Payment ledger.
- Refund.
- Audit.
- Timezone theo chi nhánh.
- Recipe/inventory relationship.
- State history.

## 10.3. Frontend theo nguyên tắc UI-first

- Render shell/layout trước khi gọi API.
- Dùng skeleton/placeholder có cùng bố cục với dữ liệu thật.
- Chuẩn hóa các trạng thái `loading`, `success`, `empty`, `error`, `offline`.
- Giữ header, sidebar, card, bảng và form hiển thị khi API lỗi.
- Có nút `Thử lại` và thông báo lỗi tại đúng vùng nội dung.
- Dữ liệu mẫu phải có nhãn rõ ràng và không được phép thực hiện thao tác ghi dữ liệu thật.
- Khi API hồi phục, cập nhật dữ liệu vào giao diện hiện có, không làm trắng trang.
- Không dùng fallback demo trong production nếu không có nhãn trạng thái.
- Tạo API client sinh từ OpenAPI.
- Dùng store chung cho session/order.
- Tách rõ customer app, staff app và prototype.
- Dùng capability token cho kiosk.
- Cân nhắc SignalR/SSE cho trạng thái bếp và order.

---

# 11. Lộ trình ưu tiên đề xuất

## Giai đoạn 0 — UI-first: hiển thị giao diện trước logic

1. Xác định shell/layout chuẩn cho từng nhóm màn hình: khách hàng, kiosk, bếp, thu ngân, quản lý.
2. Render shell ngay lập tức, không phụ thuộc vào kết quả API.
3. Tạo skeleton/placeholder cho menu, order, bảng bàn, báo cáo, kho và biểu mẫu.
4. Bổ sung trạng thái `loading`, `empty`, `error`, `offline` và nút thử lại.
5. Tách dữ liệu demo khỏi dữ liệu thật; luôn gắn nhãn `Dữ liệu mẫu` hoặc `Chưa kết nối API`.
6. Khóa các thao tác ghi dữ liệu thật khi đang offline/demo.
7. Chỉ sau khi UI ổn định mới gắn logic gọi API và mapping dữ liệu.
8. Kiểm thử route khi API timeout, trả 500, trả danh sách rỗng và trả dữ liệu hợp lệ.

## Giai đoạn 1 — Ổn định nền tảng và dữ liệu

1. Thống nhất database schema.
2. Thêm EF migrations.
3. Xóa secret mặc định.
4. Tắt seed tài khoản demo trong production.
5. Sửa phí phục vụ và tổng tiền.
6. Sửa healthcheck production.
7. Chặn HTTP khi chạy ngoài localhost.
8. Chạy ứng dụng với SQL Server thực tế và kiểm thử lại.

## Giai đoạn 1 — Bảo vệ order và payment

1. Capability token cho QR bàn.
2. Unique active session.
3. Atomic stock decrement.
4. Idempotency cho order và payment.
5. State machine cho order item.
6. Chặn Card nếu chưa có gateway.
7. Hủy món, refund và hoàn điểm.
8. Kiểm tra token bị revoke.

## Giai đoạn 2 — Kết nối các module còn thiếu

1. Inventory API.
2. Recipe API.
3. Supplier/Partner API.
4. Employee API.
5. Branch management API.
6. Menu management API.
7. Change password API.
8. Audit log.
9. Notification thật.
10. Reservation nếu sản phẩm cần đặt bàn.

## Giai đoạn 3 — Production readiness

1. Backup/restore tự động.
2. Monitoring và alert.
3. Log rotation.
4. Resource limits.
5. Image pinning.
6. CI/CD.
7. Unit/integration/E2E test.
8. Load test.
9. Security test.
10. Runbook xử lý sự cố.

---

# 12. Tiêu chí nghiệm thu sau khi sửa

Hệ thống chỉ nên được xem là sẵn sàng khi đạt các điều kiện sau:

- Database mới và database nâng cấp đều chạy được.
- Backend không còn dùng `EnsureCreated`.
- Không còn password/JWT key mặc định.
- Người biết `A01` không thể truy cập bàn khác.
- Hai request đồng thời không thể bán vượt tồn kho.
- Hai lần bấm thanh toán chỉ tạo một giao dịch.
- Tổng tiền ở giỏ hàng, hóa đơn, payment và report giống nhau.
- Phí phục vụ được tính thống nhất hoặc bỏ hoàn toàn.
- Món đã hủy không bị tính tiền nếu chính sách không cho tính.
- Card không được ghi thành công nếu chưa có gateway.
- Tài khoản bị khóa không dùng được token cũ.
- Báo cáo dùng đúng timezone Việt Nam.
- Mọi route vẫn hiển thị shell/layout khi API timeout, trả 4xx/5xx hoặc database chưa sẵn sàng.
- Mọi route có skeleton/placeholder đúng bố cục trong lúc chờ API.
- Error state và nút thử lại xuất hiện trong khung giao diện, không làm trắng trang.
- Dữ liệu mẫu được gắn nhãn rõ ràng và không được phép ghi dữ liệu thật.
- API lỗi không hiển thị dữ liệu giả như dữ liệu thật.
- Kho, công thức, nhân viên và đối tác lưu được vào database.
- Có test cho các tình huống cạnh tranh và thanh toán.
- Có backup và kiểm thử restore.

---

## Kết luận

Self_Restaurant có nền tảng tốt để tiếp tục phát triển MVP, đặc biệt ở luồng:

```text
Menu → Kiosk → Order → Kitchen → Cashier → Report
```

Tuy nhiên, nếu chưa xử lý ba nhóm vấn đề sau thì hệ thống chỉ phù hợp để trình diễn cục bộ, chưa phù hợp để vận hành nhà hàng thật:

1. Thống nhất database và chuyển sang migrations.
2. Sửa bảo mật mặc định và cơ chế bảo vệ kiosk/payment.
3. Sửa tính tiền và các lỗi đồng thời gây sai dữ liệu.
