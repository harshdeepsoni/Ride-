const router  = require("express").Router();
const auth    = require("../middleware/auth");
const ctrl    = require("../controllers/userController");

router.get("/profile",   auth, ctrl.getProfile);
router.get("/stats",     auth, ctrl.getStats);
router.put("/profile",   auth, ctrl.updateProfile);
router.put("/emergency", auth, ctrl.updateEmergency);

module.exports = router;
