import jwt from "jsonwebtoken";

const jwtUtils = {
  generateToken: (user) => {
    return jwt.sign(
      {
        id: user._id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || "7d" }
    );
  },

  verifyToken: (token) => {
    try {
      return jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      throw new Error("Token không hợp lệ hoặc đã hết hạn");
    }
  },
};

export default jwtUtils;