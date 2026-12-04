import { Link } from "react-router-dom";
import { BrandLogoIcon, ClockIcon, MapPinIcon, PhoneIcon, ShieldCheckIcon } from "./Icons";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="sn-footer">
      <div className="sn-shell sn-footer__grid">
        <div className="sn-footer__brand">
          <div className="sn-footer__logo">
            <BrandLogoIcon size={34} />
            <div>
              <strong>StayNest Homestay</strong>
              <span>Nghỉ dưỡng tinh tế • Giá minh bạch</span>
            </div>
          </div>
          <p>
            Nền tảng đặt phòng Homestay trực tuyến chuẩn xác, hỗ trợ kiểm tra lịch trống tức
            thì, giỏ đặt nhiều phòng thông minh và theo dõi trạng thái đơn theo thời gian thực.
          </p>
          <div className="sn-footer__trust">
            <ShieldCheckIcon size={16} />
            <span>Cam kết đúng phòng • Không phí ẩn</span>
          </div>
        </div>

        <div className="sn-footer__col">
          <h4>Khám phá nhanh</h4>
          <ul>
            <li>
              <Link to="/#explore">Danh sách Homestay</Link>
            </li>
            <li>
              <Link to="/?wishlist=1#explore">Homestay đã lưu</Link>
            </li>
            <li>
              <Link to="/cart">Giỏ đặt phòng</Link>
            </li>
            <li>
              <Link to="/bookings">Lịch sử đặt phòng</Link>
            </li>
          </ul>
        </div>

        <div className="sn-footer__col">
          <h4>Điểm đến phổ biến</h4>
          <ul>
            <li>
              <Link to="/?location=%C4%90%C3%A0%20L%E1%BA%A1t#explore">
                <MapPinIcon size={14} /> Đà Lạt
              </Link>
            </li>
            <li>
              <Link to="/?location=Sa%20Pa#explore">
                <MapPinIcon size={14} /> Sa Pa
              </Link>
            </li>
            <li>
              <Link to="/?location=Ph%C3%BA%20Qu%E1%BB%91c#explore">
                <MapPinIcon size={14} /> Phú Quốc
              </Link>
            </li>
            <li>
              <Link to="/?location=H%E1%BB%99i%20An#explore">
                <MapPinIcon size={14} /> Hội An
              </Link>
            </li>
          </ul>
        </div>

        <div className="sn-footer__col">
          <h4>Hỗ trợ khách hàng</h4>
          <ul className="sn-footer__contact">
            <li>
              <PhoneIcon size={14} /> Hotline: 1900 6868
            </li>
            <li>
              <ClockIcon size={14} /> Check-in: 14:00 • Check-out: 12:00
            </li>
            <li>
              <a href="/#guide">Hướng dẫn 4 bước đặt phòng</a>
            </li>
            <li>
              <a href="/#faq">Câu hỏi thường gặp</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="sn-footer__bottom">
        <div className="sn-shell sn-footer__bottom-row">
          <span>© {CURRENT_YEAR} StayNest Homestay Booking. Bảo lưu mọi quyền.</span>
          <span>Hệ thống đặt phòng Homestay trực tuyến</span>
        </div>
      </div>
    </footer>
  );
}
