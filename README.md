# EZS – Chăm sóc khách hàng tự động (bản giao diện)

Trang giao diện mẫu cho tính năng **CSKH tự động** của phần mềm quản lý spa EZS.
Hệ thống chạy theo **bộ khung điều kiện** (NẾU… THÌ…), đúc kết từ kinh nghiệm vận hành spa.
Chưa dùng AI. Trang được làm độc lập để sau này nhúng vào CRM.

> Đây là bản dựng để hình dung và trao đổi. Toàn bộ khách hàng, số liệu và hành động trên trang là **dữ liệu mẫu**. Trang chưa kết nối máy chủ và chưa gửi tin thật.

## Cách xem

Mở trực tiếp file `index.html` bằng trình duyệt. Không cần cài đặt gì.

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
index.html            Khung trang
assets/css/cskh.css   Giao diện (màu theo style EZS, hỗ trợ màn hình điện thoại và chế độ tối)
assets/js/data.js     Dữ liệu mẫu: kịch bản, khách, việc, tin chờ duyệt, nhật ký
assets/js/app.js      Logic tương tác (JavaScript thuần, không thư viện)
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

## Bản AI Agent (`agent.html`)

Giao diện song song để hình dung khi dùng trợ lý AI **EZ Bot** thay cho bộ khung điều kiện. Hai trang chuyển qua lại bằng nút **Bản điều kiện / Bản AI Agent** ở góc trên.

| Màn hình | Nội dung |
|---|---|
| **Trung tâm** | Hỏi hoặc giao việc cho EZ Bot bằng câu bình thường; EZ Bot đề xuất việc cần làm; hoạt động trực tiếp |
| **Hội thoại** | Hộp thư các cuộc trò chuyện; hiện các bước EZ Bot đã làm; tiếp quản / trả lại; duyệt yêu cầu vượt quyền |
| **Mục tiêu chăm sóc** | Đặt mục tiêu thay cho kịch bản, chọn "EZ Bot tự làm" hoặc "Hỏi tôi trước" |
| **Kiến thức** | Nguồn dữ liệu, câu EZ Bot chưa trả lời được, bài học từ nhân viên |
| **Quyền hạn** | Việc được tự làm / hỏi trước / không được làm; tình huống luôn chuyển cho người; giọng nói |
| **Thử trợ lý** | Đóng vai khách nhắn thử và xem các bước EZ Bot suy nghĩ |

Trong bản này EZ Bot trả lời theo kịch bản mẫu (`assets/js/agent.js`, hàm `intent`), chưa kết nối AI thật. Dữ liệu mẫu nằm trong `assets/js/agent-data.js`.
