import { z } from "zod";
import { registerUser } from "../../../services/auth.mjs";
import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";
import { validateBody } from "../../../middlewares/validate.mjs";

const registerSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(8),
});

export const handler = middy(async (event) => {
  const { username, password } = event.body;

  await registerUser(username, password);

  return {
    statusCode: 201,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: "User registered successfully",
      username,
    }),
  };
})
  .use(httpJsonBodyParser())
  .use(validateBody(registerSchema))
  .use(errorHandler());
