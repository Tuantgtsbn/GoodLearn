# Authentication

## Tổng quát
Hệ thống sử dụng access token và refresh token để triển khai cơ chế xác thực. Định dạng là JWT. Mã secret key có trong .env. Thời gian sống của access token khoảng 1h, refresh token là 7day.

## Nhiệm vụ: Hãy triển khai các chức năng sau:
1. Đăng nhập bằng email, mật khẩu
Mô tả: User nhập email, mật khẩu.
2. Đăng ký bằng email, mật khẩu
- Mô tả: user đăng ký tài khoản mới bằng email, mật khẩu. Có validate email, mật khẩu (tối thiểu 8 ký tự)
- Flow: User nhập email, mật khẩu -> Tạo tài khoản mới -> Gửi mã OTP về mail đăng ký -> User nhập OTP -> Tạo user mới thành công.
- Công nghệ: Gửi mail bằng resend.
3. Đăng ký bằng google
- Mô tả: user đăng ký tài khoản bằng google.
- Công nghệ sử dụng: Sử dụng better-auth.
- Flow: Bấm đăng ký -> Kiểm tra tài khoản đã tồn tại chưa -> Thông báo thành công/thất bại
4. Đăng nhập bằng google
Mô tả: user đăng nhập bằng tài khoản google