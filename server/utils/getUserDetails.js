export const getClientIp = (req) => {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }

  return req.ip || req.socket?.remoteAddress || "unknown";
};


export const getUserAgent = (req) => {
  const ua = req.headers["user-agent"];
  return ua ? ua.substring(0, 255) : "unknown";
};