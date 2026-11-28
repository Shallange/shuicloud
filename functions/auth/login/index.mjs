import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { z } from "zod";
import { loginUser } from "../../../services/auth.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";
import { validateBody } from "../../../middlewares/validate.mjs";

const loginSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(8),
});

export const handler = middy(async (event) => {

  const { username, password } = event.body;

  const { token, username: authenticatedUsername } = await loginUser(
    username,
    password,
  );

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: "Login successful",
      token,
      username: authenticatedUsername,
    }),
  };
})
  .use(httpJsonBodyParser())
  .use(validateBody(loginSchema))
  .use(errorHandler());
