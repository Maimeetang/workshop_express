var express = require("express");
var router = express.Router();
var UserSchema = require("../../models/user.model");
var { registerSchema, loginSchema } = require("../../schemas/user.schema");

var bcrypt = require("bcrypt");
var jwt = require("jsonwebtoken");

var verifyToken = require("../../middleware/jwt.decode");

router.get("/me", verifyToken, async function (req, res, next) {
  try {
    console.log(req.user.userId);
    let user = await UserSchema.findById(req.user.userId).select("-password");
    res.status(200).json({
      status: 200,
      message: "success",
      data: user,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.post("/register", async function (req, res, next) {
  try {
    const result = registerSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        status: 400,
        message: result.error.issues[0].message,
      });
    }

    const register = result.data;

    const existedUser = await UserSchema.findOne({
      username: register.username,
    });

    if (existedUser) {
      return res
        .status(409)
        .send({ status: 409, message: "username already existed" });
    }

    const user = new UserSchema({
      username: register.username,
      password: await bcrypt.hash(register.password, 10),
      status: "unapproved",
      role: "user",
    });

    await user.save();

    res.status(201).send({
      status: 201,
      message: "register success",
      data: {
        userId: user.id,
        username: user.username,
        status: user.status,
        role: user.role,
      },
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.post("/login", async function (req, res, next) {
  try {
    const result = loginSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        status: 400,
        message: result.error.issues[0].message,
      });
    }

    const login = result.data;

    const user = await UserSchema.findOne({ username: login.username });
    if (!user) {
      return res
        .status(401)
        .send({ status: 401, message: "invalid username or password" });
    }

    const compare_hash = await bcrypt.compare(login.password, user.password);
    if (!compare_hash) {
      return res
        .status(401)
        .send({ status: 401, message: "invalid username or password" });
    }

    if (user.status !== "approved") {
      return res
        .status(401)
        .send({ status: 401, message: "account under review" });
    }

    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "3h" },
    );

    res.status(200).send({
      status: 200,
      message: "login success",
      data: { token: token },
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

module.exports = router;
