import rateLimit from "express-rate-limit";

const limiter = (minutes, limit, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
    ...extra,
  });

export const loginLimiter = limiter(
  15,
  10,
  "Too many sign-in attempts. Try again in 15 minutes.",
  {
    skipSuccessfulRequests: true,
  },
);
export const enquiryLimiter = limiter(
  15,
  20,
  "Too many enquiries sent. Try again in a few minutes.",
);
