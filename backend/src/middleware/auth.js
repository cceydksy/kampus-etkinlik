import jwt from "jsonwebtoken";

function unauthorized(res, message) {
  return res.status(401).json({ error: { message } });
}

// Korumalı rotalardan önce: "Bu isteği gönderen kim?"
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return unauthorized(res, "Authentication required");
  }
  const token = header.slice("Bearer ".length).trim();
  try {
    // decode değil verify: imza ve süre kontrol edilir
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (!payload.sub) return unauthorized(res, "Invalid or expired token");
    req.user = { id: payload.sub };
    next();
  } catch {
    return unauthorized(res, "Invalid or expired token");
  }
}
