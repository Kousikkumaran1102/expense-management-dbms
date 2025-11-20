// const express = require("express");
// const {
//   loginController,
//   registerController,
// } = require("../controllers/userController");

// //router object
// const router = express.Router();

// //routers
// // POST || LOGIN USER
// router.post("/login", loginController);

// //POST || REGISTER USER
// router.post("/register", registerController);

// module.exports = router;


const express = require("express");
const router = express.Router();
const { registerController, loginController } = require("../controllers/userController");

// POST /api/v1/users/register
router.post("/register", registerController);

// POST /api/v1/users/login
router.post("/login", loginController);

module.exports = router;
