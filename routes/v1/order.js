var express = require("express");
var router = express.Router();
var OrderSchema = require("../../models/order.model");
const { create } = require("../../models/product.model");

router.get("/", async function (req, res, next) {
  try {
    const orders = await OrderSchema.find({ userId: req.user.userId })
      .populate("productId", "name")
      .sort({ createAt: -1 });
    res.status(200).send({
      status: 200,
      message: "success",
      data: orders,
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
