const router = require("express").Router();
const {
  userRegister,
  userLogin,
  driverRegister,
  driverLogin,
  sendOtp,
  verifyOtpAndRegister,
} = require("../controllers/authController");

router.post("/send-otp",        sendOtp);
router.post("/verify-otp",      verifyOtpAndRegister);
router.post("/register",        userRegister);
router.post("/login",           userLogin);
router.post("/driver/register", driverRegister);
router.post("/driver/login",    driverLogin);

module.exports = router;
