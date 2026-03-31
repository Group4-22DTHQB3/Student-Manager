import User from "../models/User.js";
import jwtUtils from "../utils/jwtUtils.js";

const userController = {
  async login(req, res) {
    try {
      const { username, password } = req.body;

      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: "Vui lòng nhập username và password",
        });
      }

      const user = await User.findOne({ username });
      if (!user) {
        return res.status(401).json({
          success: false,
          message: "Username hoặc password không đúng",
        });
      }

      // So sánh password trực tiếp (dự án đơn giản)
      if (user.password !== password) {
        return res.status(401).json({
          success: false,
          message: "Username hoặc password không đúng",
        });
      }

      // Sử dụng jwtUtils để tạo token
      const token = jwtUtils.generateToken(user);

      res.json({
        success: true,
        message: "Đăng nhập thành công",
        data: {
          user: {
            id: user._id,
            username: user.username,
            fullName: user.fullName,
            role: user.role,
            email: user.email,
          },
          token,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Lỗi server",
        error: error.message,
      });
    }
  },

  async getCurrentUser(req, res) {
    try {
      const user = await User.findById(req.user.id).select("-password");
      res.json({ success: true, data: user });
    } catch (error) {
      res.status(500).json({ success: false, message: "Lỗi server" });
    }
  },

  // Lấy danh sách tất cả users (không trả password)
  async getAllUsers(req, res) {
    try {
      const users = await User.find()
        .select("-password")           // Không trả về password
        .sort({ role: 1, fullName: 1 });

      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Lỗi khi lấy danh sách người dùng",
        error: error.message
      });
    }
  },

  // Tạo user mới (Admin tạo Staff hoặc Lecture)
  async createUser(req, res) {
    try {
      const { username, password, fullName, email, role, phone } = req.body;

      // Kiểm tra role hợp lệ
      if (!["staff", "lecture"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Chỉ được tạo tài khoản với role 'staff' hoặc 'lecture'"
        });
      }

      // Kiểm tra username hoặc email đã tồn tại
      const existingUser = await User.findOne({ $or: [{ username }, { email }] });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Username hoặc email đã tồn tại"
        });
      }

      const newUser = new User({
        username: username.toLowerCase().trim(),
        password,                    // Lưu ý: Nên hash password sau
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        role,
        phone: phone ? phone.trim() : null
      });

      await newUser.save();

      // Trả về thông tin user không có password
      const userResponse = await User.findById(newUser._id).select("-password");

      res.status(201).json({
        success: true,
        message: "Tạo tài khoản thành công",
        data: userResponse
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "Lỗi khi tạo người dùng",
        error: error.message
      });
    }
  },

  // Cập nhật thông tin user
  async updateUser(req, res) {
    try {
      const { username, fullName, email, role, phone, isActive } = req.body;
      const userId = req.params.id;

      // Không cho phép cập nhật password ở đây (nên có API đổi mật khẩu riêng)
      const updateData = {
        fullName: fullName?.trim(),
        email: email?.toLowerCase().trim(),
        phone: phone?.trim(),
        isActive
      };

      // Chỉ admin mới được đổi role
      if (role && ["staff", "lecture"].includes(role)) {
        updateData.role = role;
      }

      const updatedUser = await User.findByIdAndUpdate(
        userId,
        updateData,
        { new: true, runValidators: true }
      ).select("-password");

      if (!updatedUser) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy người dùng"
        });
      }

      res.json({
        success: true,
        message: "Cập nhật thông tin người dùng thành công",
        data: updatedUser
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: "Lỗi khi cập nhật người dùng",
        error: error.message
      });
    }
  },

  // Xóa user
  async deleteUser(req, res) {
    try {
      const userId = req.params.id;

      // Không cho phép xóa chính tài khoản admin đang đăng nhập
      if (userId === req.user.id) {
        return res.status(400).json({
          success: false,
          message: "Không thể xóa chính tài khoản của bạn"
        });
      }

      const deletedUser = await User.findByIdAndDelete(userId);

      if (!deletedUser) {
        return res.status(404).json({
          success: false,
          message: "Không tìm thấy người dùng"
        });
      }

      res.json({
        success: true,
        message: "Xóa tài khoản thành công"
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: "Lỗi khi xóa người dùng",
        error: error.message
      });
    }
  },
};

export default userController;