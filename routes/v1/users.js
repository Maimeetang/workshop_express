var express = require("express");
var router = express.Router();
var UserSchema = require("../../models/user.model");

router.get("/", async function (req, res, next) {
  try {
    let users = await UserSchema.find({}).select("-password");
    res.status(200).json({
      status: 200,
      message: "success",
      data: users,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.put("/:id/approve", async function (req, res, next) {
  try {
    const { id } = req.params;
    await UserSchema.findByIdAndUpdate(id, { status: "approved" });
    res.status(200).send({
      status: 200,
      message: "approve success",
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
