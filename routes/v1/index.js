var express = require("express");
var router = express.Router();

var verifyToken = require("../../middleware/jwt.decode");
var authorizeRole = require("../../middleware/role.middleware");

var authRouter = require("./auth");
var usersRouter = require("./users");
var productRouter = require("./product");
var orderRouter = require("./order");

router.use("/auth", authRouter);
router.use("/users", verifyToken, authorizeRole("admin"), usersRouter);
router.use("/products", verifyToken, productRouter);
router.use("/orders", verifyToken, orderRouter);

module.exports = router;
