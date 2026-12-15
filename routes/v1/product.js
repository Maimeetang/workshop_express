var express = require("express");
var router = express.Router();
var ProductSchema = require("../../models/product.model");
var OrderSchema = require("../../models/order.model");
var {
  createProductSchema,
  updateProductSchema,
} = require("../../schemas/product.schema");
var { createOrderSchema } = require("../../schemas/order.schema");

var mongoose = require("mongoose");

const multer = require("multer");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./public/images/");
  },
  filename: (req, file, cb) => {
    cb(null, new Date().getTime() + "_" + file.originalname);
  },
});

const upload = multer({ storage: storage });

router.get("/", async function (req, res, next) {
  try {
    const products = await ProductSchema.find({ userId: req.user.userId });
    res.status(200).send({
      status: 200,
      message: "success",
      data: products,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.post("/", upload.single("image"), async function (req, res, next) {
  try {
    const result = createProductSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        status: 400,
        message: result.error.issues[0].message,
      });
    }

    const productData = result.data;

    const image = req.file ? req.file.filename : undefined;

    const product = new ProductSchema({
      userId: req.user.userId,
      name: productData.name,
      price: productData.price,
      stock: productData.stock,
      description: productData.description,
      image: image,
    });

    await product.save();
    res.status(201).send({
      status: 201,
      message: "product has been created",
      data: product,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.put("/:id", upload.single("image"), async function (req, res, next) {
  try {
    const { id } = req.params;

    const result = updateProductSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        status: 400,
        message: result.error.issues[0].message,
      });
    }

    const productData = result.data;

    const image = req.file ? req.file.filename : undefined;

    const product = await ProductSchema.findOneAndUpdate(
      { _id: id, userId: req.user.userId },
      {
        name: productData.name,
        price: productData.price,
        stock: productData.stock,
        description: productData.description,
        image: image,
      },
      { new: true },
    );

    if (!product) {
      return res.status(404).send({
        status: 404,
        message: "product not found",
        data: null,
      });
    }

    res.status(200).send({
      status: 200,
      message: "product has been updated",
      data: product,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.delete("/:id", async function (req, res, next) {
  try {
    const { id } = req.params;

    const product = await ProductSchema.findOneAndDelete({
      _id: id,
      userId: req.user.userId,
    });

    if (!product) {
      return res.status(404).send({
        status: 404,
        message: "product not found",
      });
    }

    res.status(200).send({
      status: 200,
      message: "product has been deleted",
      data: product,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.get("/:id", async function (req, res, next) {
  try {
    const { id } = req.params;

    const product = await ProductSchema.findOne({
      _id: id,
      userId: req.user.userId,
    });

    if (!product) {
      return res.status(404).send({
        status: 404,
        message: "product not found",
      });
    }

    res.status(200).send({
      status: 200,
      message: "success",
      data: product,
    });
  } catch (err) {
    console.log(err);
    res.status(500).send({
      status: 500,
      message: "internal error",
    });
  }
});

router.get("/:id/orders", async function (req, res, next) {
  try {
    const { id } = req.params;

    const orders = await OrderSchema.find({
      productId: id,
      userId: req.user.userId,
    });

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

router.post("/:id/orders", async function (req, res, next) {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    const result = createOrderSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        status: 400,
        message: result.error.issues[0].message,
      });
    }

    const { quantity } = result.data;
    let order;

    await session.withTransaction(async () => {
      const product = await ProductSchema.findOneAndUpdate(
        { _id: id, userId: req.user.userId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true, session },
      );

      if (!product) {
        const exists = await ProductSchema.exists({
          _id: id,
          userId: req.user.userId,
        }).session(session);

        throw new Error(exists ? "insufficient stock" : "product not found");
      }

      console.log();
      order = new OrderSchema({
        userId: req.user.userId,
        productId: id,
        quantity,
        totalPrice: product.price * quantity,
      });

      console.log(order);
      await order.save({ session });
    });

    res.status(201).send({
      status: 201,
      message: "order has been created",
      data: order,
    });
  } catch (err) {
    if (err.message === "product not found") {
      return res.status(404).send({ status: 404, message: err.message });
    }

    if (err.message === "insufficient stock") {
      return res.status(400).send({ status: 400, message: "not enough stock" });
    }

    console.log(err);
    res.status(500).send({ status: 500, message: "internal error" });
  } finally {
    await session.endSession();
  }
});

module.exports = router;
