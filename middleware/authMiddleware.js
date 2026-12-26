import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "ავტორიზაცია აუცილებელია. გთხოვთ, შეხვიდეთ სისტემაში.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({
        message: "სერვერზე JWT_SECRET არ არის კონფიგურირებული.",
      });
    }

    const decoded = jwt.verify(token, secret);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "არავალიდური ან ვადაგასული ტოკენი.",
    });
  }
}
