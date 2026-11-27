import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { createPost } from "../../../services/posts.mjs";

import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const createPostSchema = z.object({
  title: z.string().trim().min(1).max(100),
  content: z.string().trim().min(1).max(5000),
});

const ssm = new SSMClient({ region: "eu-north-1" });

export const handler = middy(async (event) => {
  const authorization = event.headers?.authorization;
  let username = null;

  if (authorization !== undefined) {
    if (!authorization?.startsWith("Bearer ")) {
      const error = new Error("Unauthorized");
      error.statusCode = 401;
      throw error;
    }

    const token = authorization.slice(7);

    if (!token || token.includes(" ")) {
      const error = new Error("Unauthorized");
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

    let decoded;

    try {
      decoded = jwt.verify(token, secret, {
        algorithms: ["HS256"],
      });
    } catch {
      const error = new Error("Unauthorized");
      error.statusCode = 401;
      throw error;
    }

    if (
      typeof decoded !== "object" ||
      typeof decoded.username !== "string" ||
      !decoded.username
    ) {
      const error = new Error("Unauthorized");
      error.statusCode = 401;
      throw error;
    }
    username = decoded.username;
  }

  const result = createPostSchema.safeParse(event.body);

  if (!result.success) {
    return {
      statusCode: 400,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ error: "Invalid post data" }),
    };
  }

  const { title, content } = result.data;

  const post = await createPost(title, content, username);

  return {
    statusCode: 201,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: "Post created successfully",
      post,
    }),
  };
})
  .use(httpJsonBodyParser())
  .use(errorHandler());
