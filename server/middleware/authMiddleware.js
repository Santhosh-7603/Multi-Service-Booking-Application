import jwt from "jsonwebtoken";

const protectAdmin = async (req, res, next) => {
  try {
    const token = req.cookies.adminToken;
    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.adminId = decoded.id;

    next();

  } catch (error) {
    console.error("Admin auth middleware error:", error);
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};

export { protectAdmin };
