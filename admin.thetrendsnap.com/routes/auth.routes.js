const express = require("express");
const router = express.Router();

const { registerAdmin, loginAdmin } = require("../controllers/auth.controller");
const { authMiddleware } = require("../middlewares/auth.middleware");

// Creates a superadmin, so only a signed-in superadmin may call it (the admin
// panel's Settings page). The first admin comes from `node create-admin.js`.
const superadminOnly = (req, res, next) =>
  req.admin?.role === "superadmin" ? next() : res.status(403).json({ message: "Access denied" });

router.post("/register", authMiddleware, superadminOnly, registerAdmin);
router.post("/login", loginAdmin);

module.exports = router;
