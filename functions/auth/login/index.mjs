import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import jwt from "jsonwebtoken";

import { getUserByUsername } from "../../../services/users.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const loginSchema = z.object({
  username: z.string().trim().min(3).max(30),
  password: z.string().min(8),
});

const ssm = new SSMClient({ region: "eu-north-1" });

export const handler = middy(async (event) => {
  const result = loginSchema.safeParse(event.body);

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

  const user = await getUserByUsername(username);
  if (!user) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }
  const isValidPassword = await bcrypt.compare(password, user.passwordHash);

  if (!isValidPassword) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  const response = await ssm.send(
    new GetParameterCommand({
      Name: process.env.JWT_SECRET_PARAMETER,
      WithDecryption: true,
    }),
  );

  const secret = response.Parameter?.Value;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign({ username: user.username }, secret, {
    algorithm: "HS256",
    expiresIn: "1h",
  });

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: "Login succesful",
      token,
      username: user.username,
     }),
  };
})
  .use(httpJsonBodyParser())
  .use(errorHandler());
