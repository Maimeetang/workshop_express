const { z } = require("zod");

const registerSchema = z.object({
  username: z
    .string("username field is required")
    .min(4, "username must be at least 4 characters"),
  password: z
    .string("password field is required")
    .min(8, "password must be at least 8 characters"),
});

const loginSchema = z.object({
  username: z.string("username field is required"),
  password: z.string("password field is required"),
});

module.exports = {
  registerSchema,
  loginSchema,
};
