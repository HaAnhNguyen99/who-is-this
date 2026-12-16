// Danh sách quà tặng TikTok LIVE tiếng Việt (tên + số xu), chép từ bảng "Danh sách quà tặng livestream".
// Dùng để: hiện tên tiếng Việt cho quà và chọn độ nét theo mức giá cho quà không có trong bảng quà ở trang Cài đặt.
module.exports = [
  // Tiền lẻ & bình dân (5 - 99 xu)
  ['Bing Chilling', 5], ['Quả vỗ tay', 6], ["I'm Yours", 10], ['Nhìn là mê', 10], ['Chuyển động chậm', 10],
  ['Vé hành trình', 10], ['Cà phê phin', 10], ['Vòng cổ tình bạn', 10], ['Có bốn lá', 10],
  ['Thư gửi lời bài hát', 15], ['Chúc mừng Ngôi sao', 15], ['Hoan hô!', 15], ['Nghệ sĩ đường phố', 20],
  ['Takoyaki', 88], ['Gia đình', 90], ['Qanun hoàng cung', 99], ['Bậc thầy bàn mixer', 99],
  ['Đàn Sape chữa lành', 99], ['Sáo Quena gió thoảng', 99], ['Chùm chuông ngọc', 99], ['Accordion hội hè', 99],
  ['Đàn guitar Groove', 99], ['Giai điệu nở hoa', 99], ['Nấm ngân nga', 99], ['Ngôi sao mới nổi', 99],
  ['Mũ và ria mép', 99], ['Hạc giấy', 99],
  // Tiêu chuẩn (100 - 199 xu)
  ['Ngôi sao được săn đón', 100], ['Phe người Trái Đất', 100], ['Đũa thần PK', 100], ['Tiểu tinh tú', 100],
  ['Hộp quà bóng bay', 100], ['Bó hoa', 100], ['Pháo hoa giấy', 100], ['Cây Ney huyền bí', 149],
  ['Clarinet nhún nhảy', 149], ['Sáo Tempo', 149], ['Cặp kính tình yêu', 149], ['Giai điệu phím đàn', 199],
  ['Sáo Pan huyền bí', 199], ['Nhịp đập trái tim', 199], ['Robot nhịp điệu', 199], ['Kèn đồng nở hoa', 199],
  ['Mãi bên nhau', 199], ['Nước ép dưa lưới', 199], ['Rose Hand', 199], ['Chanh đá mát lạnh', 199],
  ['Pháo bông que', 199], ['Thích mưa', 199], ['Sao đêm', 199], ['Yêu bạn', 199],
  // Cao cấp (200 - 299 xu)
  ['Baglama', 200], ['Semsemia', 200], ['Vị thần phép thuật: Bắt đầu', 200], ['Vị thần phép thuật: Dung hợp', 200],
  ['Mèo', 222], ['Trống bùng nổ', 249], ['Ếch ca hát', 249], ['Bản nhạc thi vị', 249], ['Đẩy sôi động', 249],
  ['Cây đàn thơ mộng', 249], ['Mũ chóp Disco', 299], ['Nơ piano', 299], ['Đàn Lute hoa', 299],
  ['Mũ miện nhịp điệu', 299], ['Cello đu đưa', 299], ['Khăn cổ vũ', 299], ['Tiến lên!', 299],
  ['Cello lãng mạn', 299], ['Bạn đồng hành âm nhạc', 299], ['Bộ vuốt dễ thương', 299], ['Nhện giăng tơ', 299],
  ['Giày pha lê', 299], ['Phải lòng đằng ấy', 299], ['La bàn ánh sao', 299], ['Bạn bè trái cây', 299],
  ['Chó Corgi', 299], ['Găng tay đấm bốc', 299],
  // VIP & đặc biệt (300 - 399 xu)
  ['Đỉnh nhất ngân hà', 300], ['Vũ công không khí', 300], ['Ác quỷ nhạc Rock', 349], ['Hải cẩu chà đĩa', 349],
  ['Bậc thầy trống Djembe', 349], ['Tai nghe hoài cổ', 349], ['Electro mãi đỉnh', 349], ['Chopin trong mưa', 349],
  ['Nghệ sĩ Ukulele', 349], ['Giai điệu hoài cổ', 349], ['Nấm lùn chơi rock', 349], ['Cùng hát đồng thanh', 399],
  ['Gió trên cây Kemenche', 399], ['Dạ khúc hoa', 399], ['Tai nghe giai điệu', 399], ['Đôi cánh nhịp điệu', 399],
  ['Bộ DJ', 399],
].map(([name, coins]) => ({ name, coins }));
