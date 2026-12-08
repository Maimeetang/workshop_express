const mongoose = require("mongoose");
const { Schema } = mongoose;

const orderSchema = new Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "product" },
    quantity: { type: Number },
    totalPrice: { type: Number },
  },
  { timestamps: true },
);

module.exports = mongoose.model("order", orderSchema);
