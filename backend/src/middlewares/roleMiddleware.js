const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({
        success: false,
        message: "Vui lòng đăng nhập để tiếp tục."
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Bạn không có quyền thực hiện hành động này. Chỉ ${allowedRoles.join(", ")} mới được phép.`
      });
    }

    next();
  };
};

export default authorize;