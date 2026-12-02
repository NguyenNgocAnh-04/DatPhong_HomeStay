import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";

function BasePlaceholder() {
  return (
    <main className="page">
      <section className="hero">
        <h1>Homestay Booking</h1>
        <p>Khung ứng dụng nền tảng đã sẵn sàng để tích hợp các phân hệ chức năng.</p>
      </section>
    </main>
  );
}

export default function App() {
  return (
    <>
      <Navbar />
      <div className="container">
        <Routes>
          <Route path="/" element={<BasePlaceholder />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </>
  );
}
