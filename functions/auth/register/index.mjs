import bcrypt from "bcryptjs";
import { z } from "zod";
import { createUser } from "../../../services/users.mjs";
import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const registerSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(8),
});

export const handler = middy(async (event) => {
  const body = event.body;
  const result = registerSchema.safeParse(body);

  if (!result.success) {
    return {
      statusCode: 400,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ error: "Invalid username or password" }),
    };
  }
  const { username, password } = result.data;
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await createUser(username, passwordHash);
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      const conflict = new Error("Username already exists");
      conflict.statusCode = 409;
      throw conflict;
    }

    throw error;
  }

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
  .use(errorHandler());
