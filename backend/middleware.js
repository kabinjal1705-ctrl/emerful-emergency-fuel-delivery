import jwt from "jsonwebtoken";
// protect("admin") -> only admin. protect() -> any logged-in user.
export const protect = (...roles) => (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    const data = jwt.verify(token, process.env.JWT_SECRET);
    if (roles.length && !roles.includes(data.role)) return res.status(403).json({ message: "Not allowed" });
    req.user = data;
    next();
  } catch {
    res.status(401).json({ message: "Please login first" });
  }
};
