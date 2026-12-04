import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { roomApi } from "../api/roomApi";
import Pagination from "../components/Pagination";
import { RoomCardSkeleton } from "../components/Skeleton";
import useWishlistStore from "../store/useWishlistStore";
import { useReveal } from "../utils/useReveal";
import { addDays, money, todayStr } from "../utils/format";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  HeartIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "../components/Icons";

const LIMIT = 9;
const AMENITY_CHIPS = [
  "Wi-Fi",
  "Điều hòa",
  "Bếp",
  "Ban công",
  "BBQ",
  "View núi",
];
const FALLBACK_HERO_IMG =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80";

const HERO_WORDS = ["Đặt", "Homestay", "Đẹp", "•", "Giá", "Minh", "Bạch"];

const createInitialFilters = (locationParam = "") => ({
  location: locationParam,
  checkIn: "",
  checkOut: "",
  guests: "",
  keyword: "",
  minPrice: "",
  maxPrice: "",
  amenities: "",
  sort: "newest",
});

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLocation = searchParams.get("location") || "";
  const urlWishlist = searchParams.get("wishlist") === "1";

  const [filters, setFilters] = useState(() => createInitialFilters(initialLocation));
  const [applied, setApplied] = useState(() => createInitialFilters(initialLocation));
  const [areas, setAreas] = useState([]);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rooms: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [viewMode, setViewMode] = useState(urlWishlist ? "wishlist" : "all");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState("");
  const checkInRef = useRef(null);

  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  useReveal(`${data.rooms.length}-${viewMode}`);

  useEffect(() => {
    roomApi
      .getAreas()
      .then((res) => setAreas(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const locParam = searchParams.get("location") || "";
    const wishParam = searchParams.get("wishlist") === "1";
    Promise.resolve().then(() => {
      if (wishParam) {
        setViewMode("wishlist");
      } else if (locParam) {
        setViewMode("all");
        setLoading(true);
        setFilters((prev) => ({ ...prev, location: locParam }));
        setApplied((prev) => ({ ...prev, location: locParam }));
        setPage(1);
      }
    });
  }, [searchParams]);

  useEffect(() => {
    let alive = true;
    roomApi
      .getRooms({ ...applied, status: "available", page, limit: LIMIT })
      .then((res) => {
        if (alive) {
          setData(res.data);
          setError("");
        }
      })
      .catch((err) => {
        if (alive) setError(err.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [applied, page]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const set = (k) => (e) =>
    setFilters((prev) => ({ ...prev, [k]: e.target.value }));

  const setCheckIn = (e) => {
    const v = e.target.value;
    setFilters((prev) => ({
      ...prev,
      checkIn: v,
      checkOut:
        prev.checkOut && prev.checkOut > v
          ? prev.checkOut
          : v
            ? addDays(v, 1)
            : "",
    }));
  };

  const selectedAmenities = useMemo(
    () =>
      filters.amenities
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    [filters.amenities]
  );

  const toggleAmenityChip = (chip) => {
    const exists = selectedAmenities.some(
      (item) => item.toLowerCase() === chip.toLowerCase()
    );
    const nextList = exists
      ? selectedAmenities.filter((item) => item.toLowerCase() !== chip.toLowerCase())
      : [...selectedAmenities, chip];
    const nextAmenities = nextList.join(", ");
    const nextFilters = { ...filters, amenities: nextAmenities };
    setFilters(nextFilters);
    setLoading(true);
    setViewMode("all");
    setPage(1);
    setApplied(nextFilters);
  };

  const search = (e) => {
    e.preventDefault();
    if (Boolean(filters.checkIn) !== Boolean(filters.checkOut)) {
      return setFormError("Hãy chọn đủ cả ngày nhận và ngày trả phòng");
    }
    if (filters.checkIn && filters.checkOut <= filters.checkIn) {
      return setFormError("Ngày trả phòng phải sau ngày nhận phòng");
    }
    setFormError("");
    setViewMode("all");
    setLoading(true);
    setPage(1);
    setApplied(filters);
  };

  const reset = () => {
    const base = createInitialFilters("");
    setFilters(base);
    setApplied(base);
    setViewMode("all");
    setLoading(true);
    setPage(1);
    setFormError("");
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  const quickFilterLocation = (loc) => {
    const next = { ...filters, location: loc };
    setFilters(next);
    setApplied(next);
    setViewMode("all");
    setLoading(true);
    setPage(1);
    const el = document.getElementById("explore");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const detailQuery = new URLSearchParams(
    Object.entries({
      checkIn: applied.checkIn,
      checkOut: applied.checkOut,
      guests: applied.guests,
    }).filter(([, v]) => v)
  ).toString();

  const displayedRooms = viewMode === "wishlist" ? wishlistItems : data.rooms;
  const spotlightRoom = data.rooms[0];

  const handleHeroMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    setTilt({ x, y });
  };

  const handleToggleHeart = (e, room) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(room);
    setToast(added ? `Đã lưu "${room.name}" vào yêu thích` : `Đã bỏ lưu "${room.name}"`);
  };

  const marqueeItems = useMemo(() => {
    const base = [
      ...(areas.length > 0 ? areas : ["Đà Lạt", "Sa Pa", "Phú Quốc", "Hội An"]),
      "Wi-Fi tốc độ cao",
      "Không gian bếp riêng",
      "Ban công ngắm cảnh",
      "BBQ sân vườn",
    ];
    return [...base, ...base];
  }, [areas]);

  return (
    <div>
      <section className="sn-hero">
        <div className="sn-shell sn-hero__grid">
          <div>
            <span className="sn-hero__eyebrow">
              <SparklesIcon size={15} />
              Nền tảng đặt phòng Homestay chuẩn xác &amp; trực quan
            </span>
            <h1 className="sn-hero__title">
              {HERO_WORDS.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="sn-hero__word"
                  style={{ animationDelay: `${idx * 65}ms` }}
                >
                  {word}
                </span>
              ))}
            </h1>
            <p className="sn-hero__lead">
              Tìm Homestay phù hợp theo điểm đến, ngày nhận – trả phòng và tiện nghi yêu thích.
              Kiểm tra lịch trống theo thời gian thực và đặt nhiều phòng chỉ trong một lần gửi.
            </p>
            <div className="sn-hero__ctas">
              <a href="#explore" className="sn-btn sn-btn--primary">
                Khám phá phòng ngay
                <ArrowRightIcon size={17} />
              </a>
              <Link to="/cart" className="sn-btn sn-btn--hero-ghost">
                Mở giỏ đặt phòng
              </Link>
            </div>
            <div className="sn-hero__badges">
              <span>
                <CheckCircleIcon size={16} />
                Lịch trống chống trùng tự động
              </span>
              <span>
                <ClockIcon size={16} />
                Check-in 14:00 • Check-out 12:00
              </span>
              <span>
                <ShieldCheckIcon size={16} />
                Hủy linh hoạt trước giờ nhận
              </span>
            </div>
          </div>

          <div
            className="sn-hero__visual"
            onMouseMove={handleHeroMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
          >
            <div
              className="sn-hero-card"
              style={{
                transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`,
              }}
            >
              <div className="sn-hero-card__media">
                <img
                  src={spotlightRoom?.images?.[0] || FALLBACK_HERO_IMG}
                  alt={spotlightRoom?.name || "Homestay nổi bật"}
                />
                <span className="sn-hero-card__chip">
                  <MapPinIcon size={13} />
                  {spotlightRoom?.location || "Đà Lạt"}
                </span>
              </div>
              <div className="sn-hero-card__body">
                <div>
                  <strong>{spotlightRoom?.name || "Không gian nghỉ dưỡng chọn lọc"}</strong>
                  <span>
                    Tối đa {spotlightRoom?.maxGuests || 4} khách • Xác nhận giữ chỗ nhanh
                  </span>
                </div>
                <div className="sn-hero-card__price">
                  {spotlightRoom ? money(spotlightRoom.price) : "850.000 ₫"}
                  <span> / đêm</span>
                </div>
              </div>
            </div>

            <div className="sn-hero-float sn-hero-float--top">
              <div className="sn-hero-float__dot">
                <CheckCircleIcon size={18} />
              </div>
              <div>
                <strong>Giữ chỗ tức thì</strong>
                <span>Khóa lịch chống đặt trùng</span>
              </div>
            </div>

            <div className="sn-hero-float sn-hero-float--bottom">
              <div className="sn-hero-float__dot sn-hero-float__dot--orange">
                <CalendarIcon size={18} />
              </div>
              <div>
                <strong>{data.total || 6}+ Homestay</strong>
                <span>Kiểm tra ngày trống theo giờ</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sn-shortcuts-wrap">
        <div className="sn-shell sn-shortcuts">
          <button
            type="button"
            className="sn-shortcut-card"
            onClick={() => {
              const el = document.getElementById("explore");
              if (el) el.scrollIntoView({ behavior: "smooth" });
              setTimeout(() => checkInRef.current?.focus(), 350);
            }}
          >
            <div className="sn-shortcut-card__icon">
              <CalendarIcon size={21} />
            </div>
            <div>
              <strong>Tìm theo ngày trống</strong>
              <span>Tự động ẩn phòng đã có khách đặt</span>
            </div>
          </button>

          <button
            type="button"
            className="sn-shortcut-card"
            onClick={() => {
              setViewMode("wishlist");
              const el = document.getElementById("explore");
              if (el) el.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <div className="sn-shortcut-card__icon sn-shortcut-card__icon--orange">
              <HeartIcon size={21} filled={wishlistItems.length > 0} />
            </div>
            <div>
              <strong>Homestay đã lưu ({wishlistItems.length})</strong>
              <span>Xem lại danh sách phòng yêu thích</span>
            </div>
          </button>

          <Link to="/cart" className="sn-shortcut-card">
            <div className="sn-shortcut-card__icon sn-shortcut-card__icon--emerald">
              <SparklesIcon size={21} />
            </div>
            <div>
              <strong>Giỏ đặt nhiều phòng</strong>
              <span>Gộp đơn &amp; kiểm tra trùng lịch</span>
            </div>
          </Link>

          <Link to="/bookings" className="sn-shortcut-card">
            <div className="sn-shortcut-card__icon">
              <ShieldCheckIcon size={21} />
            </div>
            <div>
              <strong>Theo dõi &amp; Hủy đơn</strong>
              <span>Quản lý lịch sử đặt phòng cá nhân</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="sn-metrics-band" data-reveal="">
        <div className="sn-shell sn-metrics-grid">
          <div className="sn-metric-box">
            <strong>{data.total || 6}+</strong>
            <span>Homestay đang sẵn sàng</span>
          </div>
          <div className="sn-metric-box">
            <strong>{areas.length || 4}+</strong>
            <span>Điểm đến du lịch nổi bật</span>
          </div>
          <div className="sn-metric-box">
            <strong>14:00 – 12:00</strong>
            <span>Khung giờ lưu trú chuẩn</span>
          </div>
          <div className="sn-metric-box">
            <strong>100%</strong>
            <span>Giá niêm yết không phí ẩn</span>
          </div>
        </div>
      </section>

      <section className="sn-marquee-section" aria-label="Điểm đến và tiện nghi nổi bật">
        <div className="sn-marquee">
          {marqueeItems.map((item, idx) => (
            <button
              key={`${item}-${idx}`}
              type="button"
              className="sn-marquee__pill"
              onClick={() => {
                if (areas.includes(item)) {
                  quickFilterLocation(item);
                } else {
                  const keyword = item.split(" ")[0];
                  toggleAmenityChip(keyword === "Không" ? "Bếp" : keyword);
                  const el = document.getElementById("explore");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                }
              }}
            >
              <MapPinIcon size={14} />
              <span>{item}</span>
            </button>
          ))}
        </div>
      </section>

      <section id="explore" className="sn-section">
        <div className="sn-shell">
          <div className="sn-section-head" data-reveal="">
            <div>
              <span className="sn-eyebrow">Khám phá phòng</span>
              <h2>Tìm kiếm &amp; chọn Homestay phù hợp</h2>
              <p>
                {viewMode === "wishlist"
                  ? `${wishlistItems.length} phòng trong danh sách yêu thích của bạn`
                  : `${data.total} phòng khả dụng theo điều kiện lọc`}
              </p>
            </div>

            <div className="sn-view-tabs">
              <button
                type="button"
                className={`sn-view-tab ${viewMode === "all" ? "is-active" : ""}`}
                onClick={() => setViewMode("all")}
              >
                Tất cả phòng
              </button>
              <button
                type="button"
                className={`sn-view-tab ${viewMode === "wishlist" ? "is-active" : ""}`}
                onClick={() => setViewMode("wishlist")}
              >
                <HeartIcon size={15} filled={viewMode === "wishlist"} />
                Đã lưu ({wishlistItems.length})
              </button>
            </div>
          </div>

          <form className="sn-filter-panel" onSubmit={search} data-reveal="">
            <div className="sn-filter-grid">
              <label className="sn-field">
                Khu vực
                <select value={filters.location} onChange={set("location")}>
                  <option value="">Tất cả khu vực</option>
                  {areas.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sn-field">
                Nhận phòng
                <input
                  ref={checkInRef}
                  type="date"
                  min={todayStr()}
                  value={filters.checkIn}
                  onChange={setCheckIn}
                />
              </label>

              <label className="sn-field">
                Trả phòng
                <input
                  type="date"
                  min={filters.checkIn ? addDays(filters.checkIn, 1) : todayStr()}
                  value={filters.checkOut}
                  onChange={set("checkOut")}
                />
              </label>

              <label className="sn-field">
                Số khách
                <input
                  type="number"
                  min="1"
                  placeholder="Bất kỳ"
                  value={filters.guests}
                  onChange={set("guests")}
                />
              </label>

              <label className="sn-field">
                Tên / địa chỉ
                <input
                  placeholder="Tìm theo tên phòng hoặc đường"
                  value={filters.keyword}
                  onChange={set("keyword")}
                />
              </label>

              <label className="sn-field">
                Giá từ (VND)
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={filters.minPrice}
                  onChange={set("minPrice")}
                />
              </label>

              <label className="sn-field">
                Giá đến (VND)
                <input
                  type="number"
                  min="0"
                  placeholder="Không giới hạn"
                  value={filters.maxPrice}
                  onChange={set("maxPrice")}
                />
              </label>

              <label className="sn-field">
                Sắp xếp
                <select value={filters.sort} onChange={set("sort")}>
                  <option value="newest">Mới nhất</option>
                  <option value="priceAsc">Giá tăng dần</option>
                  <option value="priceDesc">Giá giảm dần</option>
                  <option value="name">Tên A-Z</option>
                </select>
              </label>
            </div>

            <div className="sn-amenity-bar">
              <div className="sn-chip-list">
                {AMENITY_CHIPS.map((chip) => {
                  const active = selectedAmenities.some(
                    (item) => item.toLowerCase() === chip.toLowerCase()
                  );
                  return (
                    <button
                      key={chip}
                      type="button"
                      className={`sn-chip ${active ? "is-selected" : ""}`}
                      onClick={() => toggleAmenityChip(chip)}
                    >
                      {chip}
                    </button>
                  );
                })}
              </div>

              <div className="sn-filter-actions">
                <button type="button" className="sn-btn sn-btn--outline sn-btn--sm" onClick={reset}>
                  Xóa lọc
                </button>
                <button type="submit" className="sn-btn sn-btn--primary sn-btn--sm">
                  <SearchIcon size={15} />
                  Tìm phòng
                </button>
              </div>
            </div>
          </form>

          {formError && <p className="banner err">{formError}</p>}
          {error && <p className="banner err">{error}</p>}

          {viewMode === "all" && loading ? (
            <RoomCardSkeleton count={6} />
          ) : displayedRooms.length === 0 ? (
            <div className="empty-box">
              <p style={{ margin: "0 0 12px" }}>
                {viewMode === "wishlist"
                  ? "Bạn chưa lưu Homestay nào vào danh sách yêu thích."
                  : "Không tìm thấy phòng phù hợp với điều kiện lọc hiện tại."}
              </p>
              <button type="button" className="sn-btn sn-btn--outline sn-btn--sm" onClick={reset}>
                {viewMode === "wishlist" ? "Xem tất cả phòng" : "Đặt lại bộ lọc"}
              </button>
            </div>
          ) : (
            <div className="sn-room-grid">
              {displayedRooms.map((r) => {
                const liked = wishlistItems.some((item) => item._id === r._id);
                return (
                  <article className="sn-room-card" key={r._id}>
                    <div className="sn-room-card__thumb">
                      <Link to={`/rooms/${r._id}${detailQuery ? `?${detailQuery}` : ""}`}>
                        <img
                          src={r.images?.[0] || FALLBACK_HERO_IMG}
                          alt={r.name}
                        />
                      </Link>
                      <div className="sn-room-card__shade" />
                      <span className="sn-room-card__loc">
                        <MapPinIcon size={13} />
                        {r.location}
                      </span>
                      <button
                        type="button"
                        className={`sn-heart-btn ${liked ? "is-liked" : ""}`}
                        aria-label={liked ? "Bỏ yêu thích" : "Lưu vào yêu thích"}
                        onClick={(e) => handleToggleHeart(e, r)}
                      >
                        <HeartIcon size={17} filled={liked} />
                      </button>
                    </div>

                    <div className="sn-room-card__body">
                      <div className="sn-room-card__top">
                        <h3 className="sn-room-card__title">{r.name}</h3>
                        <span className="sn-status-pill sn-status-pill--ok">Sẵn sàng</span>
                      </div>

                      <div className="sn-room-card__meta">
                        <span>
                          <UsersIcon size={14} />
                          Tối đa {r.maxGuests} khách
                        </span>
                      </div>

                      {r.amenities?.length > 0 && (
                        <div className="sn-room-card__tags">
                          {r.amenities.slice(0, 3).map((item) => (
                            <span className="sn-tag-mini" key={item}>
                              {item}
                            </span>
                          ))}
                          {r.amenities.length > 3 && (
                            <span className="sn-tag-mini">+{r.amenities.length - 3}</span>
                          )}
                        </div>
                      )}

                      <div className="sn-room-card__foot">
                        <div className="sn-price">
                          <strong>{money(r.price)}</strong>
                          <span>/ đêm</span>
                        </div>
                        <Link
                          to={`/rooms/${r._id}${detailQuery ? `?${detailQuery}` : ""}`}
                          className="sn-btn sn-btn--navy sn-btn--sm"
                        >
                          Xem &amp; Đặt phòng
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {viewMode === "all" && (
            <Pagination
              page={page}
              totalPages={data.totalPages}
              onChange={(nextPage) => {
                setLoading(true);
                setPage(nextPage);
                const el = document.getElementById("explore");
                if (el) el.scrollIntoView({ behavior: "smooth" });
              }}
            />
          )}
        </div>
      </section>

      <section id="guide" className="sn-section sn-section--sky">
        <div className="sn-shell">
          <div className="sn-section-head" data-reveal="">
            <div>
              <span className="sn-eyebrow">Quy trình 4 bước</span>
              <h2>Hướng dẫn đặt phòng Homestay nhanh chóng</h2>
              <p>Rõ ràng từ bước lọc ngày trống đến nhận phòng đúng giờ</p>
            </div>
          </div>

          <div className="sn-guide-grid" data-reveal="">
            <div className="sn-step-card">
              <div className="sn-step-card__num">01</div>
              <h3>Chọn điểm đến &amp; ngày</h3>
              <p>Lọc theo khu vực, ngày nhận – trả phòng, số lượng khách và tiện nghi mong muốn.</p>
              <div className="sn-step-card__tip">
                Mẹo: Chọn đủ ngày để hệ thống loại bỏ phòng đã có lịch trùng.
              </div>
            </div>

            <div className="sn-step-card">
              <div className="sn-step-card__num">02</div>
              <h3>Xem chi tiết &amp; lịch trống</h3>
              <p>Kiểm tra bộ ảnh thực tế, mô tả tiện nghi và danh sách các ngày đã được đặt.</p>
              <div className="sn-step-card__tip">
                Mẹo: Nhấn nút trái tim để lưu nhanh các phòng ưng ý để so sánh.
              </div>
            </div>

            <div className="sn-step-card">
              <div className="sn-step-card__num">03</div>
              <h3>Đặt ngay hoặc Giỏ đặt</h3>
              <p>Gửi đơn trực tiếp hoặc thêm nhiều phòng vào Giỏ đặt để kiểm tra trùng giờ &amp; gửi 1 lần.</p>
              <div className="sn-step-card__tip">
                Mẹo: Ghi chú giờ dự kiến đến giúp chủ nhà chuẩn bị phòng chu đáo hơn.
              </div>
            </div>

            <div className="sn-step-card">
              <div className="sn-step-card__num">04</div>
              <h3>Theo dõi &amp; Check-in</h3>
              <p>Kiểm tra trạng thái đơn tại Lịch sử đặt phòng và nhận phòng lúc 14:00.</p>
              <div className="sn-step-card__tip">
                Mẹo: Bạn có thể hủy đơn chủ động trước thời điểm nhận phòng.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sn-section">
        <div className="sn-shell sn-info-cols" data-reveal="">
          <div className="sn-panel">
            <h3>Trạng thái xử lý đơn đặt phòng</h3>
            <div className="sn-legend-list">
              <div className="sn-legend-item">
                <span className="bk-badge bk-badge--pending">Chờ duyệt</span>
                <div>
                  <strong>Đơn mới gửi từ khách hàng</strong>
                  <p>Phòng được giữ khung giờ tạm thời trong lúc chờ Quản trị viên xác nhận.</p>
                </div>
              </div>
              <div className="sn-legend-item">
                <span className="bk-badge bk-badge--confirmed">Đã xác nhận</span>
                <div>
                  <strong>Sẵn sàng đón bạn đúng ngày giờ</strong>
                  <p>Đơn đã được duyệt hoàn tất và ghi nhận doanh thu trên hệ thống.</p>
                </div>
              </div>
              <div className="sn-legend-item">
                <span className="bk-badge bk-badge--cancelled">Đã hủy</span>
                <div>
                  <strong>Đơn đã được hủy hoặc từ chối</strong>
                  <p>Khung giờ tự động được mở lại ngay để khách khác có thể đặt.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="sn-panel">
            <h3>Cần lưu ý trước khi nhận phòng</h3>
            <div className="sn-check-list">
              <div className="sn-check-item">
                <CheckCircleIcon size={18} />
                <span>Mang theo CCCD / Hộ chiếu trùng khớp thông tin người đặt phòng.</span>
              </div>
              <div className="sn-check-item">
                <CheckCircleIcon size={18} />
                <span>Giờ nhận phòng từ 14:00 và trả phòng trước 12:00 để đảm bảo vệ sinh phòng.</span>
              </div>
              <div className="sn-check-item">
                <CheckCircleIcon size={18} />
                <span>Kiểm tra số khách không vượt quá sức chứa tối đa của mỗi Homestay.</span>
              </div>
              <div className="sn-check-item">
                <CheckCircleIcon size={18} />
                <span>Nếu đổi kế hoạch, hãy vào mục Lịch sử để hủy đơn trước giờ nhận phòng.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="sn-section sn-section--sky">
        <div className="sn-shell" data-reveal="">
          <div className="sn-section-head">
            <div>
              <span className="sn-eyebrow">Giải đáp thắc mắc</span>
              <h2>Câu hỏi thường gặp</h2>
            </div>
          </div>

          <div className="sn-faq-list">
            <details className="sn-faq-item">
              <summary>
                Tại sao hệ thống đặt giờ nhận phòng 14:00 và trả phòng 12:00?
                <span className="sn-faq-plus">+</span>
              </summary>
              <p>
                Khoảng thời gian 2 giờ từ 12:00 đến 14:00 giúp đội ngũ Homestay dọn dẹp, khử
                khuẩn và chuẩn bị tiện nghi sạch sẽ nhất cho đoàn khách tiếp theo.
              </p>
            </details>

            <details className="sn-faq-item">
              <summary>
                Chức năng Giỏ đặt phòng có tác dụng gì khác với Đặt ngay?
                <span className="sn-faq-plus">+</span>
              </summary>
              <p>
                Khi bạn đi nhóm đông hoặc lên lịch nhiều chặng ở nhiều phòng khác nhau, Giỏ đặt
                giúp lưu tạm các phòng, tự kiểm tra trùng khung giờ giữa các đơn và gửi hàng loạt
                chỉ với một thao tác.
              </p>
            </details>

            <details className="sn-faq-item">
              <summary>
                Tôi có thể hủy đơn sau khi đã gửi yêu cầu đặt phòng không?
                <span className="sn-faq-plus">+</span>
              </summary>
              <p>
                Có. Chỉ cần truy cập trang Lịch sử đặt phòng trước thời điểm nhận phòng diễn ra,
                bạn có thể nhấn Hủy đơn trực tiếp trên hệ thống.
              </p>
            </details>

            <details className="sn-faq-item">
              <summary>
                Nếu hai người đặt cùng một phòng vào cùng khung ngày thì sao?
                <span className="sn-faq-plus">+</span>
              </summary>
              <p>
                Backend áp dụng cơ chế khóa theo từng phòng kết hợp kiểm tra giao nhau thời gian,
                đảm bảo đơn gửi sau nếu bị trùng sẽ nhận thông báo rõ ràng mà không bao giờ đặt đè.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="sn-section">
        <div className="sn-shell" data-reveal="">
          <div className="sn-cta-banner">
            <div>
              <h2>Sẵn sàng cho kỳ nghỉ tiếp theo?</h2>
              <p>
                Chọn điểm đến yêu thích hoặc kiểm tra các phòng bạn đã thêm vào Giỏ đặt ngay hôm nay.
              </p>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a href="#explore" className="sn-btn sn-btn--primary">
                Tìm phòng ngay
              </a>
              <Link to="/bookings" className="sn-btn sn-btn--hero-ghost">
                Xem lịch sử đơn
              </Link>
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
