const { z } = require("zod");

const createOrderSchema = z.object({
  quantity: z
    .number("quantity field is required")
    .min(1, "the quantity must be greater than 0"),
});

module.exports = {
  createOrderSchema,
};
