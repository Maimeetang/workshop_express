const mongoose = require("mongoose");
const { Schema } = mongoose;

const productSchema = new Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
    name: { type: String },
    price: { type: Number },
    stock: { type: Number },
    description: { type: String },
    image: { type: String },
  },
  { timestamps: true },
);

module.exports = mongoose.model("product", productSchema);
