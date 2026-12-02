/**
 * Chuẩn JSON trả về thống nhất: { success, message, data }
 */
export const sendSuccess = (res, status, message, data = null) =>
  res.status(status).json({
    success: true,
    message,
    data,
  });

export const sendError = (res, status, message, data = null) =>
  res.status(status).json({
    success: false,
    message,
    data,
  });

export const httpError = (statusCode, message) =>
  Object.assign(new Error(message), { statusCode });
