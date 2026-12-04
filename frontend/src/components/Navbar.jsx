import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { roomApi } from "../api/roomApi";
import useCartStore from "../store/useCartStore";
import useWishlistStore from "../store/useWishlistStore";
import {
  BrandLogoIcon,
  CartIcon,
  ChevronDownIcon,
  HeartIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "./Icons";

export default function Navbar() {
  const { user, logout } = useAuth();
  const cartCount = useCartStore((s) => s.items.length);
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [areas, setAreas] = useState([]);
  const [scrolled, setScrolled] = useState(false);
  const megaRef = useRef(null);

  useEffect(() => {
    let alive = true;
    roomApi
      .getAreas()
      .then((res) => {
        if (alive && Array.isArray(res.data)) {
          setAreas(res.data);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled((window.scrollY || 0) > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  const selectArea = (area) => {
    setMegaOpen(false);
    setOpen(false);
    if (area) {
      navigate(`/?location=${encodeURIComponent(area)}#explore`);
    } else {
      navigate("/#explore");
    }
  };

  const initials = (user?.fullName || "U")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <header className={`sn-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="sn-topbar">
        <div className="sn-shell sn-topbar__inner">
          <div className="sn-topbar__left">
            <span className="sn-topbar__item">
              <PhoneIcon size={14} />
              Hotline đặt phòng: <strong>1900 6868</strong>
            </span>
            <span className="sn-topbar__dot" />
            <span className="sn-topbar__item">Hỗ trợ 07:00 – 22:00 hằng ngày</span>
          </div>
          <div className="sn-topbar__right">
            <span className="sn-topbar__pill">
              <SparklesIcon size={13} />
              Nhận phòng 14:00 • Trả phòng 12:00 • Giá niêm yết minh bạch
            </span>
          </div>
        </div>
      </div>

      <div className="sn-header__main">
        <div className="sn-shell sn-header__row">
          <Link to="/" className="sn-brand" onClick={() => setOpen(false)}>
            <BrandLogoIcon size={34} />
            <div className="sn-brand__text">
              <span className="sn-brand__name">StayNest</span>
              <span className="sn-brand__tag">Homestay Booking</span>
            </div>
          </Link>

          <div className="sn-header__mega-wrap" ref={megaRef}>
            <button
              type="button"
              className={`sn-area-trigger ${megaOpen ? "is-open" : ""}`}
              aria-expanded={megaOpen}
              onClick={() => setMegaOpen((prev) => !prev)}
            >
              <MapPinIcon size={16} />
              <span>Điểm đến</span>
              <ChevronDownIcon size={15} className="sn-caret" />
            </button>

            {megaOpen && (
              <div className="sn-mega" role="menu">
                <div className="sn-mega__head">
                  <div>
                    <strong>Khu vực Homestay nổi bật</strong>
                    <p>Chọn nhanh điểm đến phù hợp với lịch trình của bạn</p>
                  </div>
                  <button
                    type="button"
                    className="sn-mega__all"
                    onClick={() => selectArea("")}
                  >
                    Tất cả điểm đến
                  </button>
                </div>
                <div className="sn-mega__grid">
                  {areas.length > 0 ? (
                    areas.map((area) => (
                      <button
                        key={area}
                        type="button"
                        className="sn-mega__item"
                        onClick={() => selectArea(area)}
                      >
                        <MapPinIcon size={15} />
                        <span>{area}</span>
                      </button>
                    ))
                  ) : (
                    <span className="sn-mega__empty">Đang cập nhật khu vực...</span>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="sn-header__actions">
            <Link
              to="/?wishlist=1#explore"
              className="sn-action-pill"
              title="Danh sách yêu thích"
            >
              <HeartIcon size={16} filled={wishlistCount > 0} />
              <span className="sn-action-pill__label">Yêu thích</span>
              {wishlistCount > 0 && <span className="sn-badge-count">{wishlistCount}</span>}
            </Link>

            <Link to="/cart" className="sn-action-pill sn-action-pill--cart" title="Giỏ đặt phòng">
              <CartIcon size={16} />
              <span className="sn-action-pill__label">Giỏ đặt</span>
              {cartCount > 0 && (
                <span className="sn-badge-count sn-badge-count--orange">{cartCount}</span>
              )}
            </Link>

            {user ? (
              <div className="sn-user-box">
                <NavLink to="/profile" className="sn-user-pill">
                  <span className="sn-avatar-sm">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.fullName} />
                    ) : (
                      initials
                    )}
                  </span>
                  <span className="sn-user-pill__name">{user.fullName}</span>
                </NavLink>
                <button type="button" className="sn-logout-btn" onClick={handleLogout}>
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="sn-auth-btns">
                <Link to="/login" className="sn-btn-nav sn-btn-nav--ghost">
                  Đăng nhập
                </Link>
                <Link to="/register" className="sn-btn-nav sn-btn-nav--orange">
                  Đăng ký
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`sn-burger ${open ? "is-open" : ""}`}
            aria-label="Mở menu điều hướng"
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <nav className="sn-subnav" aria-label="Điều hướng chính">
        <div className="sn-shell sn-subnav__inner">
          <div className="sn-subnav__group">
            <NavLink to="/" end className="sn-navlink">
              Trang chủ
            </NavLink>
            <NavLink to="/cart" className="sn-navlink">
              Giỏ đặt{cartCount > 0 ? ` (${cartCount})` : ""}
            </NavLink>
            <NavLink to="/?wishlist=1#explore" className="sn-navlink">
              Đã lưu{wishlistCount > 0 ? ` (${wishlistCount})` : ""}
            </NavLink>
            {user && (
              <NavLink to="/bookings" className="sn-navlink">
                Lịch sử đặt phòng
              </NavLink>
            )}
            <a href="/#guide" className="sn-navlink">
              Hướng dẫn đặt
            </a>
            <a href="/#faq" className="sn-navlink">
              Hỏi đáp
            </a>
          </div>

          {user?.role === "admin" && (
            <div className="sn-subnav__admin">
              <span className="sn-admin-chip">
                <ShieldCheckIcon size={14} />
                Quản trị
              </span>
              <NavLink to="/admin/rooms" className="sn-navlink sn-navlink--admin">
                Phòng
              </NavLink>
              <NavLink to="/admin/bookings" className="sn-navlink sn-navlink--admin">
                Đơn đặt
              </NavLink>
              <NavLink to="/admin/stats" className="sn-navlink sn-navlink--admin">
                Doanh thu
              </NavLink>
              <NavLink to="/admin/users" className="sn-navlink sn-navlink--admin">
                Người dùng
              </NavLink>
            </div>
          )}
        </div>
      </nav>

      <div className={`sn-drawer ${open ? "is-open" : ""}`}>
        <div className="sn-drawer__inner">
          <NavLink to="/" end onClick={() => setOpen(false)}>
            Trang chủ
          </NavLink>
          <NavLink to="/?wishlist=1#explore" onClick={() => setOpen(false)}>
            Homestay đã lưu ({wishlistCount})
          </NavLink>
          <NavLink to="/cart" onClick={() => setOpen(false)}>
            Giỏ đặt ({cartCount})
          </NavLink>
          {user ? (
            <>
              <NavLink to="/bookings" onClick={() => setOpen(false)}>
                Lịch sử đặt phòng
              </NavLink>
              <NavLink to="/profile" onClick={() => setOpen(false)}>
                Hồ sơ cá nhân ({user.fullName})
              </NavLink>
              {user.role === "admin" && (
                <div className="sn-drawer__admin">
                  <span className="sn-drawer__label">Khu vực Quản trị</span>
                  <NavLink to="/admin/rooms" onClick={() => setOpen(false)}>
                    Quản lý phòng
                  </NavLink>
                  <NavLink to="/admin/bookings" onClick={() => setOpen(false)}>
                    Quản lý đơn đặt
                  </NavLink>
                  <NavLink to="/admin/stats" onClick={() => setOpen(false)}>
                    Thống kê doanh thu
                  </NavLink>
                  <NavLink to="/admin/users" onClick={() => setOpen(false)}>
                    Quản lý người dùng
                  </NavLink>
                </div>
              )}
              <button type="button" className="sn-drawer__logout" onClick={handleLogout}>
                Đăng xuất
              </button>
            </>
          ) : (
            <div className="sn-drawer__auth">
              <Link to="/login" className="sn-btn sn-btn--outline" onClick={() => setOpen(false)}>
                Đăng nhập
              </Link>
              <Link to="/register" className="sn-btn sn-btn--primary" onClick={() => setOpen(false)}>
                Đăng ký tài khoản
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
