import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "adventure-time-dev-secret";

export function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: "7d" },
  );
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Token JWT absent ou invalide." });
  }

  const token = header.slice(7);

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.auth = payload;
    next();
  } catch {
    return res.status(401).json({ message: "Token JWT absent ou invalide." });
  }
}
