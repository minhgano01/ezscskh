# EZS – Chăm sóc khách hàng tự động (bản giao diện)

Trang giao diện mẫu cho tính năng **CSKH tự động** của phần mềm quản lý spa EZS.
Hệ thống chạy theo **bộ khung điều kiện** (NẾU… THÌ…), đúc kết từ kinh nghiệm vận hành spa.
Chưa dùng AI. Trang được làm độc lập để sau này nhúng vào CRM.

> Đây là bản dựng để hình dung và trao đổi. Toàn bộ khách hàng, số liệu và hành động trên trang là **dữ liệu mẫu**. Trang chưa kết nối máy chủ và chưa gửi tin thật.


## Bản V5: V4 kết hợp 3 công đoạn CRM (`v5.html`)

Giữ nguyên giao diện và phần Chat, Page/Telesales của V4, bổ sung phần còn lại theo tài liệu "Mô hình CRM xuyên suốt 3 công đoạn của Spa". Bản V4 không đổi, vẫn mở ở `index.html`.

| Menu | Nội dung |
|---|---|
| Bảng lịch | Xem theo tuần, hoặc theo ngày với mỗi cột một nhân viên. Có lịch quay lại tư vấn và buổi liệu trình, lọc theo loại lịch, cơ sở |
| Chat đa kênh | Như V4, thêm công đoạn khách đang ở và mẫu trả lời riêng từng bộ phận |
| Page/Telesales | Như V4. Khách đến thì bấm "Đã đến", điền phiếu bàn giao, hệ thống mở Deal cho Tư vấn tại cơ sở. Thêm nút "Khách hủy" |
| Tư vấn tại cơ sở | Tiếp nhận khách, nhu cầu thực tế, báo giá, ưu đãi (vượt mức thì chờ quản lý duyệt), Chốt Deal thành đơn hàng, Chưa chốt, Thất bại, khách đến trực tiếp |
| CSKH | Tự nhận khách từ đơn hàng, theo dõi số buổi, đánh giá hài lòng, phản hồi, mua thêm, giới thiệu bạn, nhu cầu mới, đơn mua online |
| Bệnh án | Bệnh án điện tử, Lịch laser, Phiếu laser, Liên thông. Chỉ bác sĩ, điều dưỡng đúng cơ sở ghi được, Quản lý chỉ xem |
| Thống kê - Báo cáo | Tổng quan, 3 bộ phận, Nguồn khách, Phối hợp nhân viên, Automation. Nhân viên chỉ thấy "KPI của tôi" |
| Cài đặt | Tiến trình của 3 bộ phận kèm mẫu tin, Automation kèm nhật ký chạy, Nhãn dùng chung theo nhóm, Phòng khám và liên thông, Phân quyền |

- **Ba màn danh sách** (Page/Telesales, Tư vấn tại cơ sở, CSKH) đều có thêm: Bộ lọc nâng cao, Lịch nhắc chung, Lịch sử chăm sóc chung, và nút Công cụ (chuyển khách sang nhân viên khác, nhập danh sách số điện thoại, xuất Excel). Mặc định chỉ Quản lý thấy nút Công cụ, đổi được trong Phân quyền ở chức năng "Chuyển, nhập, xuất nhiều khách".
- **Đặt lịch** chọn được cơ sở, nhân viên làm, giường, nhiều dịch vụ và khách đi cùng. Người hoặc giường đang bận thì không chọn được.
- **Hành trình:** phần thứ ba trong chi tiết mỗi khách, ghép ticket, Deal, hồ sơ chăm sóc theo từng lượt. Mỗi đơn hàng chỉ tính doanh thu một lần.
- **Đổi tài khoản** ở góc phải menu để xem thử từng vai trò. Đây là bản mẫu, chưa có đăng nhập thật.
- **Automation** chỉ chạy cho đúng bộ phận đang phụ trách. Khi bàn giao, tin và việc đang chờ của bộ phận cũ tự dừng, xem ở Nhật ký chạy.
- **Mở thẳng một màn:** `v5.html#v5-lich`, `#v5-chat`, `#v5-ticket`, `#v5-ticket-nhac`, `#v5-cskh-lich-su`, `#v5-tu-van`, `#v5-tu-van-TV00040`, `#v5-cskh`, `#v5-cskh-CS00042`, `#v5-bao-cao-nguon`, `#v5-cai-dat-nhan`, `#v5-cai-dat-phan-quyen`, `#v5-benh-an`, `#v5-benh-an-lich`, `#v5-benh-an-phieu`, `#v5-benh-an-lien-thong`, `#v5-benh-an-BA00002`, `#v5-cai-dat-phong-kham`.
- **Chưa làm so với tài liệu:** phần AI (tự phân loại khách, tự viết nội dung, đề xuất ưu đãi), hiện dùng gợi ý và mẫu tin soạn sẵn. Bảng số liệu tháng trong báo cáo là số minh họa của tài liệu, cộng thêm thao tác trên trang.
- **Cần nối khi triển khai:** API các kênh, tổng đài, bán hàng (POS), lịch, danh sách nhân viên làm dịch vụ và giường, đăng nhập và lưu trữ. Dữ liệu trên trang trở về ban đầu khi tải lại, trừ ô ghi chú.

| File | Nội dung |
|---|---|
| `assets/js/v5-store.js` | Dữ liệu mẫu và luật nghiệp vụ, không đụng giao diện |
| `assets/js/v5-app.js` | Khung trang, menu, đổi tài khoản, điều hướng |
| `assets/js/v5-record.js` | Danh sách và chi tiết dùng chung cho 3 bộ phận, phần của Page/Telesales |
| `assets/js/v5-tools.js`, `v5-xlsx.js` | Bộ lọc, Lịch nhắc, Lịch sử chăm sóc, chuyển khách, nhập danh sách, xuất Excel |
| `assets/js/v5-booking.js` | Đặt lịch hẹn, dùng chung cho 3 bộ phận |
| `assets/js/v5-deal.js`, `v5-care.js`, `v5-trip.js` | Tư vấn tại cơ sở, CSKH, Hành trình |
| `assets/js/v5-chat.js`, `v5-customer.js`, `v5-calendar.js`, `v5-report.js`, `v5-settings.js` | Các màn còn lại |
| `assets/js/v5-emr-store.js` | Dữ liệu mẫu và luật của bệnh án, phiếu laser, đơn thuốc, giấy phép |
| `assets/js/v5-emr-export.js` | Dựng gói đơn thuốc, xuất XML/JSON, cổng gửi thử `V.gateway` |
| `assets/js/v5-emr.js`, `v5-clinic.js` | Menu Bệnh án, trang Cài đặt Phòng khám và liên thông |
| `assets/css/v5.css` | Giao diện V5, mọi lớp nằm trong `.v5` |
| `tests/v5-store.test.js`, `v5-emr.test.js` | Kiểm tra luật nghiệp vụ, chạy `node --test tests/*.test.js` |

### Bệnh án, phiếu laser và liên thông Bộ Y tế

Thử nhanh: mở `v5.html#v5-benh-an-lich`, đổi tài khoản ở góc phải sang **Bích Liên** (điều dưỡng) hoặc **BS. Quốc Huy** (bác sĩ).

1. **Lập bệnh án:** hành chính, tiền sử, dị ứng, khám, loại da. Khách ký phiếu đồng ý ngay trên màn hình. Chỉ bác sĩ ghi được chẩn đoán ICD-10 và chỉ định laser.
2. **Bác sĩ ký:** đủ mục mới ký được. Ký xong bệnh án khóa, chỉ thêm được mục bổ sung, đính chính kèm lý do, nội dung đã ký giữ nguyên. Mọi lần mở, sửa, ký đều vào Nhật ký.
3. **Ghi buổi laser:** hỏi chống chỉ định, bắn thử, máy và thông số, phản ứng, ảnh trước và sau. Có mục cần cân nhắc thì điều dưỡng gửi bác sĩ, bác sĩ cho phép mới lưu được. Thông số vượt giới hạn của máy hoặc máy quá hạn bảo dưỡng thì không lưu được.
4. **Lưu phiếu:** trừ một buổi trong gói ở CSKH và nhắc CSKH gọi khách. CSKH chỉ thấy tóm tắt ở thẻ "Buổi laser", không thấy chẩn đoán, tiền sử, ảnh.
5. **Đơn thuốc và Liên thông:** bác sĩ kê đơn, hệ thống gửi (thử), đơn lỗi nằm trong hàng đợi để gửi lại. Bệnh án đã ký xuất được XML hoặc JSON, bệnh án thiếu mục thì báo rõ thiếu gì.

Cơ sở chưa khai đủ giấy phép hoạt động, mã cơ sở khám chữa bệnh và người chịu trách nhiệm chuyên môn thì không bật được bệnh án. Gói laser ở đó vẫn trừ buổi theo cách cũ trong CSKH.

**Đang giả lập, chưa dùng cho khách thật:**

- Gửi đơn thuốc chỉ chạy trong trình duyệt, không gọi ra ngoài. Chữ ký của bác sĩ và khách không có giá trị pháp lý.
- Dữ liệu, ảnh và nhật ký mất khi tải lại trang. Phân quyền chạy ở trình duyệt nên chỉ để minh họa.
- Mã ICD-10, danh mục thuốc, giới hạn máy, danh sách chống chỉ định, lời dặn và nội dung phiếu đồng ý đều là mẫu. Cần bác sĩ và người phụ trách pháp lý duyệt.
- Tệp XML đặt tên trường theo bảng 1, 2, 3 của QĐ 3176/QĐ-BYT, phiếu laser là phần thêm riêng. Tệp chưa đủ trường và chưa qua bộ kiểm tra của Bộ Y tế, các trường còn thiếu được liệt kê ở màn Liên thông.

**Cần nối khi triển khai:** máy chủ lưu bệnh án có mã hóa, sao lưu, nhật ký không sửa được và phân quyền ở máy chủ; chữ ký số; mã liên thông của cơ sở và bác sĩ do Hệ thống đơn thuốc quốc gia cấp (giữ ở máy chủ, không để trong trình duyệt); danh mục dùng chung của Bộ Y tế. Phần cần thay nằm ở `V.gateway` và các hàm trong `v5-emr-store.js`. Kho mã này đang công khai nên không đưa dữ liệu khách thật hay mật khẩu vào.

## Bản V4: trang quản trị dạng web (mặc định khi mở trang)

Giao diện theo đúng phần mềm EZS (thẻ trắng, nền kem, cam là màu thao tác), menu ngang 6 mục:

| Menu | Trạng thái |
|---|---|
| Chat đa kênh | Hộp thư chung cho tin nhắn và bình luận Facebook, TikTok, Zalo, Shopee (Shopee là đánh giá sản phẩm). Lưu số điện thoại thì automation tạo ticket |
| Page/Telesales | Danh sách ticket đang chăm sóc và màn chi tiết: trạng thái, ghi cuộc gọi, ghi chú, việc cần làm, lịch hẹn, automation sắp chạy |
| Tư vấn tại cơ sở, CSKH, Thống kê - Báo cáo | Màn trắng, chờ thiết kế |
| Cài đặt | Cài đặt tiến trình (trạng thái, thứ tự, thời gian nhắc, mục tiêu chăm sóc, lý do đóng) và Cài đặt Automation (Khi, Nếu, Thì) |

- **Tag riêng:** trong chi tiết ticket, mỗi nhân viên tự tạo bộ tag (tên, màu) để phân loại, có cột "Tag riêng" ở danh sách để xem, gắn nhanh và lọc. Bản mẫu chưa có đăng nhập nên chọn nhân viên bằng tay ở ô "Tag của".
- **Bảng lịch:** mục đầu tiên của menu, hiện lịch hẹn theo tuần lấy từ ticket (`v4-calendar.js`), bấm một lịch để mở ticket.
- **Ghi chú tạm:** mỗi menu có một ô ghi chú ngay dưới menu ngang, bấm để xem và sửa. Lưu trong trình duyệt đang dùng (`localStorage`), máy khác không thấy.
- **Mở thẳng một màn:** `#v4-chat`, `#v4-ticket`, `#v4-ticket-TK00141`, `#v4-cai-dat-tien-trinh`, `#v4-cai-dat-automation`.
- **Automation chạy thật trên dữ liệu mẫu** với 5 sự kiện: khách để lại số điện thoại, có ticket mới, khách đặt lịch hẹn, ticket chuyển trạng thái, khách không đến. Các sự kiện khác tạo và lưu được, nhưng cần máy chủ mới kích hoạt.
- **Cần nối khi triển khai:** API của từng kênh, tổng đài, lưu trữ và đăng nhập. Phần cần thay nằm trong `v4-store.js`, giao diện chỉ gọi các hàm ở đó. Cần kiểm tra quyền nhắn riêng, ẩn bình luận của từng kênh.

| File | Nội dung |
|---|---|
| `assets/js/v4-store.js` | Dữ liệu mẫu và luật nghiệp vụ, không đụng giao diện |
| `assets/js/v4-app.js` | Khung trang, menu, ghi chú theo menu, điều hướng |
| `assets/js/v4-chat.js`, `v4-ticket.js`, `v4-settings.js` | Từng màn hình |
| `assets/js/v4-customer.js` | Phần Thông tin khách hàng trong chi tiết ticket |
| `assets/css/v4.css` | Giao diện V4, mọi lớp nằm trong `.v4` |

## Bản V3: CRM 3 công đoạn

Làm theo tài liệu "Mô hình CRM xuyên suốt 3 công đoạn của Spa": **01 Page / Telesale → 02 Tư vấn & Bán hàng → 03 Chăm sóc sau bán**, dùng chung một hồ sơ khách.
Trang không còn nút chọn phiên bản. Mở các bản bằng địa chỉ: `index.html#v1`, `#v2`, `#v3`; Bảng quản lý chi tiết: `#quan-ly`.

**Điều hướng:** Trung tâm CRM → công đoạn → chức năng → khách hàng. Ở cấp chức năng, nhánh thu gọn lên đầu trang và màn hình làm việc mở rộng bên dưới.

**Đợt 1 (đã làm):** menu đủ 33 mục, 3 bảng quy trình (kéo thẻ hoặc bấm nút), hồ sơ hành trình khách, bàn giao, xem thử theo 5 vai trò, cấu hình mốc thời gian và phân quyền, tổng quan.
**Đợt 2:** hội thoại đa kênh, kịch bản cho 21 nhóm khách, mẫu nội dung, đề xuất AI, nhật ký thực thi.
**Đợt 3:** 8 báo cáo. Các mục thuộc đợt 2 và 3 đã có trong menu, mở ra thấy nội dung dự kiến.

### Nhánh mở: nút "Thêm nhánh"

Mọi vai trò đều tạo được nhánh mới từ Trung tâm CRM, không cần lập trình. Chọn một trong 6 mẫu (Marketing & Ưu đãi, Bảo hành & Khiếu nại, Cộng tác viên, Công nợ & Trả góp, Đào tạo học viên, Khách doanh nghiệp) hoặc tự ghép từ đầu, tối đa 6 khối mỗi nhánh:

| Khối | Dùng để |
|---|---|
| Danh sách khách | Lọc khách theo 11 điều kiện (số ngày chưa đến, còn nợ, nguồn, nhóm chăm sóc…), khách phải đúng mọi điều kiện |
| Quy trình | Bảng 2 đến 7 bước tự đặt, mỗi thẻ là một khách hoặc một việc, chương trình |
| Việc cần làm | Giao việc, đặt hạn, đánh dấu xong |
| Tin nhắn tự động | Soạn sẵn theo danh sách hoặc theo bước, nhân viên duyệt rồi mới gửi; một khách không nhận hai tin trong ngày từ các nhánh |
| Chi phí theo nguồn | Nhập chi phí quảng cáo, tự tính tiền trên mỗi khách đến |

- **Vòng đời:** nhân viên tạo → chờ duyệt → Quản lý duyệt chạy thử → chính thức → lưu làm mẫu chung (không mang theo dữ liệu khách). Quản lý tự tạo thì chạy thử ngay.
- **Giới hạn:** nhánh chỉ đọc dữ liệu của 3 công đoạn, không sửa được công đoạn, bàn giao, doanh thu hay phân quyền gốc. Trung tâm hiện tối đa 3 nhánh, các nhánh khác nằm trong mục Thêm nhánh.
- **Lưu trữ:** nhánh được lưu trong trình duyệt đang dùng (`localStorage`), máy khác không thấy. Khi nhúng vào EZS cần lưu trên máy chủ.

**Những chỗ tài liệu chưa rõ, đang tạm chọn (chờ sếp chốt):**

| Vấn đề | Đang làm |
|---|---|
| Bán online | Page / Telesale được tạo đơn online theo quyền (bật tắt trong Cấu hình), đơn chuyển thẳng CSKH |
| Check-in | Thêm vai trò Lễ tân; Lễ tân hoặc Quản lý bấm check-in, hệ thống tự bàn giao sang Tư vấn spa |
| CSKH đề xuất Deal | Tư vấn spa tiếp nhận thì mới thành Deal; khách chỉ hỏi thêm thì tạo ticket cho Page / Telesale |
| Doanh thu | Theo giá trị đơn hàng, có thêm cột thực thu; mỗi đơn chỉ tính một lần |

| File | Nội dung |
|---|---|
| `assets/js/crm-store.js` | Dữ liệu mẫu và luật nghiệp vụ, không đụng giao diện |
| `assets/js/crm-views.js` | Menu và phần vẽ từng màn hình |
| `assets/js/crm-actions.js` | Biểu mẫu và thao tác |
| `assets/js/crm-branches.js` | Luật của nhánh mở: mẫu, khối, điều kiện lọc, duyệt, tin nhắn |
| `assets/js/crm-builder.js` | Màn hình ghép nhánh và từng khối |
| `assets/js/hub-v3.js` | Điều hướng theo nhánh, kéo thả |
| `assets/css/crm.css` | Giao diện V3 |
| `tests/*.test.js` | Kiểm tra luật nghiệp vụ và nhánh mở, chạy bằng `node --test` |

Dữ liệu mẫu tải lại trang là về ban đầu, trừ các nhánh tự tạo.

## Cách xem

Mở trực tiếp file `index.html` bằng trình duyệt. Không cần cài đặt gì.

## Trung tâm CSKH (`index.html`)

Màn hình mở đầu chỉ có **một nút "Trung tâm CSKH"** ở giữa, viền gradient chuyển động (xanh dương → xanh trời → xanh ngọc).
Điều hướng **theo nhánh**, mỗi lần chọn là đi sâu một cấp:

```
Trung tâm CSKH ──▶ Phòng ban ──▶ Chức năng ──▶ Bảng chi tiết
```

- **Cấp 1 – Phòng ban:** bấm nút trung tâm, 8 phòng ban tỏa ra thành vòng tròn, có số việc đang chờ.
- **Cấp 2 – Chức năng:** chọn một phòng ban, phòng ban trượt vào giữa; Trung tâm thu thành chấm nhỏ trên nhánh; các chức năng nở ra bên phải: *Việc cần xử lý*, *Tin chờ duyệt* (nếu có) và từng *kịch bản tự động*.
- **Cấp 3 – Chi tiết:** chọn một chức năng, bảng chi tiết trượt ra ở cuối nhánh: danh sách việc (đánh dấu kết quả), tin chờ duyệt (duyệt / bỏ qua) hoặc kịch bản (bật/tắt, chỉnh con số, xem tin nhắn mẫu).
- **Quay lại:** bấm chấm của cấp trước trên nhánh, bấm đường dẫn ở góc trên, nút *Quay lại* hoặc phím Esc.
- Chuyển động dùng đường cong kiểu Apple `cubic-bezier(.32,.72,0,1)`: nút được chọn trượt mềm vào giữa, nút anh em mờ và nhòe dần, cấp con nở ra lần lượt, đường nhánh mọc theo.
- Màn hình hẹp (dưới 1000px): nhánh chạy dọc như cây thư mục.

| Phòng ban | Phụ trách | Nhóm kịch bản |
|---|---|---|
| Lễ tân & lịch hẹn | Nhắc lịch, xác nhận, giảm bỏ hẹn | Sắp đến hẹn |
| Chăm sóc sau dịch vụ | Hỏi thăm, phát hiện phản ứng | Vừa làm dịch vụ |
| Liệu trình & gói | Nhắc buổi tiếp, gói sắp hết, gia hạn | Đang theo liệu trình, Sắp hết gói |
| Giữ chân khách | Khách mới, lâu chưa quay lại, sinh nhật | Khách mới, Lâu chưa quay lại, Dịp đặc biệt |
| Phản hồi & khiếu nại | Đánh giá, khách chưa hài lòng | Đánh giá & khiếu nại |
| Thu ngân & bán hàng | Công nợ, đặt cọc, mua lại sản phẩm | Mua lại & công nợ |
| Báo cáo | Kết quả 30 ngày, tin gửi gần đây | |
| Cài đặt chung | Mở trang cài đặt trong Bảng quản lý | |

Cây chức năng khai báo trong `assets/js/hub.js` (biến `DEPTS` và hàm `getNode`).

## Trung tâm CSKH bản V2 (`v2.html`)

Cùng cách điều hướng theo nhánh như V1, nhưng **bám sát chức năng EZS hiện có** (tham khảo huongdan.ezs.vn và ezs.vn).
Nút **V1 | V2** ở góc dưới bên phải để chuyển qua lại giữa hai bản. Các bản nằm chung trang `index.html` và đổi tại chỗ; mở `index.html#v2` để vào thẳng V2.

- **Nhãn cho từng kịch bản và chức năng:** *Có sẵn EZS* · *Nâng cấp* (EZS có nền tảng, bổ sung thêm) · *Mới* (đề xuất mới).
- **Thuật ngữ EZS:** thẻ liệu trình, thẻ tiền, thẻ bảo hành, hồ sơ da, nhật ký khách hàng, cấp bậc, khách "không đến", Mục cần xử lý, lịch dự kiến buổi tiếp theo, báo cáo cảnh báo sớm.
- **Kênh gửi:** App Go Beauty (tin nhắn miễn phí) trước, Zalo nếu khách chưa cài App, SMS dự phòng.
- **Mỗi kịch bản ghi rõ dùng dữ liệu, chức năng EZS nào** (ví dụ: Thẻ bảo hành, Bảng lịch).
- **Nhánh mới Team CSKH:** chia khách cho nhân viên, chiến dịch chăm sóc theo tiêu chí, lịch sử chăm sóc.
- **Nhánh mới Marketing & ưu đãi:** tin nhắn App, voucher, minigame, affiliate, tích điểm đổi quà.
- **Kịch bản thêm mới:** nhắc trước 1 giờ, lịch đặt online chưa xác nhận, nhắc buổi bảo hành, thẻ tiền sắp hết số dư, chúc mừng lên cấp bậc.
- **Báo cáo** có thêm mục *Báo cáo cảnh báo sớm → đã chuyển thành việc CSKH*.

File: `assets/js/data-v2.js` (dữ liệu V2, dựng từ `data.js`), `assets/js/hub-v2.js`, `assets/js/switch.js` (nút chuyển). `v2.html` chỉ chuyển hướng sang `index.html#v2`.

## Bảng quản lý chi tiết (`index.html#quan-ly`, dùng dữ liệu của V1)

## Các màn hình

| Màn hình | Nội dung |
|---|---|
| **Tổng quan** | Số liệu trong ngày; **hành trình khách hàng** 6 chặng (bấm vào từng chặng để xem khách và kịch bản đang chạy); việc cần xử lý ngay; lịch gửi hôm nay; kết quả 30 ngày; nút tạm dừng toàn bộ |
| **Kịch bản tự động** | 17 kịch bản mẫu chia theo 9 nhóm; bật/tắt; tìm kiếm (gõ không dấu vẫn được) |
| **Trình sửa kịch bản** | 5 bước: Khi nào chạy → Áp dụng cho ai → Làm gì → Nội dung tin → Giới hạn. Chỉnh con số bằng nút **− / +**, chèn thông tin tự điền, xem trước tin trên điện thoại theo từng khách mẫu, xem số khách khớp điều kiện |
| **Việc hôm nay** | Danh sách khách nhân viên cần gọi, có mức ưu tiên, lý do và gợi ý lời nói; đánh dấu kết quả |
| **Tin chờ duyệt** | Tin có ưu đãi, gia hạn hoặc công nợ chờ chủ spa duyệt, sửa hoặc bỏ qua |
| **Nhật ký gửi tin** | Tin đã gửi, trạng thái và phản hồi của khách |
| **Cài đặt chung** | Cách xưng hô, giờ yên lặng, giới hạn số tin, thứ tự ưu tiên khi trùng, kênh gửi (Zalo/SMS) |

## Cấu trúc thư mục

```
index.html            Trung tâm CSKH, chứa cả bản V1 và V2
quan-ly.html          Chuyển hướng sang index.html#quan-ly
assets/css/cskh.css   Giao diện chung (màu theo style EZS, hỗ trợ điện thoại và chế độ tối)
assets/css/hub.css    Hiệu ứng gradient và bố cục của Trung tâm
assets/js/data.js     Dữ liệu mẫu: kịch bản, khách, việc, tin chờ duyệt, nhật ký
assets/js/hub.js      Logic Trung tâm CSKH (V1)
v2.html               Chuyển hướng sang index.html#v2
assets/js/switch.js   Nút chuyển V1 / V2 trong cùng trang
assets/js/data-v2.js  Dữ liệu mẫu V2
assets/js/hub-v2.js   Logic Trung tâm CSKH (V2)
assets/js/app.js      Logic Bảng quản lý (JavaScript thuần, không thư viện)
```

## Cấu trúc một kịch bản (để đội lập trình làm backend)

```js
{
  id: 'r7',
  g: 'lieutrinh',               // nhóm / chặng hành trình
  name: 'Nhắc buổi liệu trình tiếp theo',
  on: true,                     // bật / tắt
  mode: 'auto',                 // auto: tự gửi | approve: duyệt trước | staff: giao nhân viên gọi
  ch: 'zalo',                   // zalo | sms | call
  when: [                       // thời điểm chạy, dạng câu; object là tham số chủ spa chỉnh được
    'Đến ngày dự kiến buổi tiếp mà chưa đặt lịch thì nhắc lúc',
    { k: 't', v: '10:00', type: 'time' },
    'trễ quá', { k: 'd', v: 7, min: 3, max: 14, u: 'ngày' }, 'thì giao nhân viên gọi'
  ],
  conds: [['Số buổi còn lại', '≥', '1']],   // điều kiện lọc khách: [trường, phép so sánh, giá trị]
  act: 'Gửi tin nhắc kèm giờ trống của KTV quen',
  msg: 'Dạ {ten} ơi, đã đến {buoi_tiep} của gói {ten_goi} rồi ạ…', // {biến} tự điền theo khách
  btn: ['Giữ chỗ giúp tôi', 'Chọn giờ khác'],                    // nút bấm trên Zalo
  limits: [true, true, true]    // bỏ qua khách có lịch sắp tới / vừa phàn nàn / chỉ gửi 1 lần
}
```

Các trường `base`, `w` và `stat` trong `data.js` chỉ dùng để minh họa số liệu trên giao diện.

## Hướng tích hợp vào CRM

1. Thay `window.CSKH_DATA` trong `data.js` bằng dữ liệu lấy từ API. Gợi ý các API:
   - `GET/PUT /cskh/rules`: danh sách kịch bản, bật/tắt, sửa
   - `GET /cskh/rules/:id/preview?customer=`: số khách khớp và nội dung tin xem trước
   - `GET /cskh/tasks?date=` và `PATCH /cskh/tasks/:id`: việc cho nhân viên, ghi kết quả
   - `GET /cskh/approvals` và `POST /cskh/approvals/:id/{approve|skip}`: tin chờ duyệt
   - `GET /cskh/logs`: nhật ký gửi tin
   - `GET/PUT /cskh/settings`: cài đặt chung
2. Phía máy chủ cần một **bộ chạy định kỳ** (ví dụ mỗi 15 phút):
   - Quét kịch bản đang bật, lọc khách theo điều kiện
   - Áp dụng giới hạn chống làm phiền và thứ tự ưu tiên
   - Gửi qua Zalo ZNS (dự phòng SMS), tạo việc hoặc tin chờ duyệt
3. Lưu đồng ý nhận tin và danh sách khách từ chối nhận tin, theo quy định bảo vệ dữ liệu cá nhân.
