import middy from "@middy/core";
import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";
import { z } from "zod";
import jwt from "jsonwebtoken";
import { deletePost } from "../../../services/posts.mjs";

import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const postIdSchema = z.string().uuid();

const ssm = new SSMClient({ region: "eu-north-1" });

export const handler = middy(async (event) => {
  const authorization = event.headers?.authorization;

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

  const username = decoded.username;

  const postIdResult = postIdSchema.safeParse(event.pathParameters?.postId);

  if (!postIdResult.success) {
    const error = new Error("Invalid post ID");
    error.statusCode = 400;
    throw error;
  }

  try {
    await deletePost(postIdResult.data, username);

    return {
      statusCode: 204,
    };
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      const notFound = new Error("Post not found");
      notFound.statusCode = 404;
      throw notFound;
    }

    throw error;
  }
}).use(errorHandler());
