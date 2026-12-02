import jwt from "jsonwebtoken";
import { sendError } from "../utils/response.js";

/**
 * Xác thực JWT Bearer Token trong header Authorization.
 */
export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendError(res, 401, "Chưa đăng nhập hoặc thiếu token xác thực");
  }

  try {
    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return sendError(res, 500, "Thiếu cấu hình JWT_SECRET trên máy chủ");
    }
    const decoded = jwt.verify(token, secret);
    req.user = { id: decoded.id, role: decoded.role };
    return next();
  } catch {
    return sendError(res, 401, "Token không hợp lệ hoặc đã hết hạn");
  }
};

/**
 * Kiểm tra quyền theo danh sách role được phép.
 */
export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return sendError(res, 403, "Bạn không có quyền truy cập chức năng này");
  }
  return next();
};

export const adminOnly = authorize("admin");
