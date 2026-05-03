const router = require("express").Router();
const auth   = require("../middleware/auth");
const ctrl   = require("../controllers/driverController");

router.get("/profile",          auth, ctrl.getProfile);
router.put("/location",         auth, ctrl.updateLocation);
router.put("/toggle",           auth, ctrl.toggleAvailable);
router.get("/current-ride",     auth, ctrl.currentRide);
router.put("/:id/accept",       auth, ctrl.acceptRide);
router.put("/:id/start",        auth, ctrl.startRide);
router.put("/:id/complete",     auth, ctrl.completeRide);

module.exports = router;
