export function sendSuccess(res, data, message = "", status = 200) {
  return res.status(status).json({
    success: true,
    message,
    data,
    error: null,
  });
}

export function sendFail(res, status, message, error = null) {
  return res.status(status).json({
    success: false,
    message,
    data: null,
    error: error ?? message,
  });
}
