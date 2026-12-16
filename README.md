# Game TikTok LIVE "ĐÂY LÀ AI?"

Giao diện Giáng sinh: tuyết rơi, cành thông, đèn nháy, quả châu, kẹo gậy, mũ Noel trên icon quà và avatar trong khung cảm ơn, pháo tuyết + sao khi lộ hết ảnh. Phần trang trí nằm trong `public/christmas.js`.

Đồ trang trí 3D (vòng tầm gửi, quả cầu, chú lùn ôm kẹo gậy, tuần lộc) là các model trong `public/models/`, vị trí chỉnh trong `public/decor3d.js`. Model rất nặng nên mỗi model chỉ được dựng hình một lần lúc mở game (mất vài giây), sau đó không tốn sức xử lý khi live.

Tiếng dao cắt "cộc cộc" được tạo bằng code; bật/tắt và chỉnh âm lượng ở mục 4 trang Cài đặt.

Mỗi lượt cắt xong, ảnh pixel của người tặng bay lên và được kẹp vào dây đèn phía trên (tối đa 4 khung, ảnh mới nhất được giữ, ảnh cũ nhất rơi xuống).

Người xem tặng quà, ảnh đại diện của họ hiện lên thành một khối pixel trên thớt. Con dao cắt dần từng lát cho tới khi lộ hết ảnh. Quà càng to thì ảnh càng nét.

## Cài đặt (làm một lần)

1. Cài **Node.js** bản LTS tại https://nodejs.org (bấm Next liên tục đến hết).
2. Giải nén thư mục game ra máy, ví dụ `D:\game-ai-day`.

## Mỗi lần LIVE

1. Bấm đúp **start.bat**. Một cửa sổ đen sẽ mở ra (đừng tắt nó), kèm trang **Cài đặt** trên trình duyệt.
   - Trên Mac hoặc Linux: mở Terminal trong thư mục game, chạy `npm install` (chỉ lần đầu) rồi `npm start`.
2. Mở **TikTok LIVE Studio**, thêm nguồn **Link** (hoặc "Trang web"):
   - Địa chỉ: `http://localhost:3000/`
   - Kích thước: **1080 × 1920** (khung dọc).
3. Bắt đầu phát LIVE.
4. Ở trang Cài đặt, nhập **tên TikTok** của bạn (không cần @) rồi bấm **Kết nối**. Chấm xanh nghĩa là đã kết nối.

## Trang Cài đặt (http://localhost:3000/settings.html)

- **Ngôn ngữ màn hình game**: nút chuyển Tiếng Việt / English. Màn hình game đổi ngay; khi chọn English, tên quà hiện theo tên TikTok gốc.
- **Tên hiển thị (tiếng Việt)**: tên quà hiện trên màn hình game (mặc định Rose → Hoa hồng, Finger Heart → Bắn tim, Doughnut → Bánh donut, Hand Heart → Tim bằng tay). Cột **Tên quà TikTok** giữ tên tiếng Anh để khớp với quà TikTok gửi về.
- **Quà và độ phân giải**: bật hoặc tắt từng quà, đổi biểu tượng, số xu hiển thị và độ phân giải (số pixel mỗi cạnh, tối đa 160). Có thể thêm quà mới. Tên quà phải khớp với tên TikTok gửi về; xem mục **Quà vừa nhận** để chép đúng tên.
- **Quà khác theo mức giá**: quà không có trong bảng quà vẫn được chơi, độ nét theo số xu: Tiền lẻ 5–99 xu (mặc định 64), Tiêu chuẩn 100–199 (96), Cao cấp 200–299 (128), VIP 300+ (160). Danh sách 95 quà tiếng Việt nằm trong `gift-catalog.js`; nếu tên quà TikTok gửi về trùng danh sách, màn hình game hiện tên tiếng Việt. Game kết nối TikTok bằng ngôn ngữ tiếng Việt để TikTok gửi tên quà tiếng Việt nếu hỗ trợ.
- **Quà khác**: nếu bật, quà không có trong danh sách vẫn được chơi với độ phân giải bạn chọn.
- **Thời gian**: số giây cắt cho mỗi lượt (như nhau cho mọi quà) và số giây giữ ảnh sau khi lộ hết.
- **Nhạc nền**: tải file nhạc lên (tối đa 2 GB, có hiện % đang tải; hoặc chép thẳng file vào thư mục `data/music`), chọn bài, chỉnh âm lượng, bật hoặc tắt.
- **Thử tặng**: giả lập một người tặng quà để xem trước, không cần đang LIVE.
- **Bỏ qua lượt** và **Xoá hàng chờ**.

Mọi thay đổi tự lưu và áp dụng ngay lên màn hình game.

## Quy tắc

- Mỗi lần tặng quà là một lượt. Một chuỗi combo (ví dụ Rose x10) chỉ tính **1 lượt**.
- Các lượt xếp hàng theo thứ tự tặng, hiện ở dòng **TIẾP**.
- Nếu không tải được avatar, game dùng một hình con vật ngẫu nhiên thay thế.

## Lưu ý

- Game đọc quà bằng thư viện không chính thức `tiktok-live-connector` (TikTok không có API chính thức cho việc này). Nếu hay bị lỗi kết nối, tạo API key miễn phí tại eulerstream.com rồi dán vào mục "Nâng cao" trong trang Cài đặt.
- Nếu nhạc không phát trong LIVE Studio, bấm chuột vào màn hình game một lần. Có thể tắt nhạc ở màn hình game bằng địa chỉ `http://localhost:3000/?music=0`.
- Xem thử khi chưa LIVE: `http://localhost:3000/?demo=1` sẽ tự tạo quà giả liên tục.
- Chỉ dùng nhạc bạn có quyền sử dụng để tránh bị TikTok tắt tiếng.
