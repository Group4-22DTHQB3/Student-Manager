import User from "../models/User.js";

const userService = {
  // Tìm user theo username
  async findByUsername(username) {
    return await User.findOne({ username });
  },

  // Tạo user mới (dùng cho seed hoặc register)
  async createUser(userData) {
    const user = new User(userData);
    const saved = await user.save();
    return await User.findById(saved._id).select("-password");
  },

  // Lấy tất cả user (không trả password)
  async getAllUsers() {
    return await User.find().select("-password");
  }
};

export default userService;