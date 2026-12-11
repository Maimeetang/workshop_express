const { z } = require("zod");

const productSchema = z.object({
  name: z.string("name field is required").min(1, "name is required"),
  price: z.coerce
    .number("price field is required")
    .min(1, "the price must be greater than 0"),
  stock: z.coerce
    .number("stock field is required")
    .min(1, "the stock must be greater than 0"),
  description: z.string().optional(),
  image: z.file().optional(),
});

const createProductSchema = productSchema;

const updateProductSchema = productSchema.partial();

module.exports = {
  createProductSchema,
  updateProductSchema,
};
