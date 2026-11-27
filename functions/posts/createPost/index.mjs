import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { z } from "zod";
import { createPost } from "../../../services/posts.mjs";
import { optionalAuth } from "../../../middlewares/auth.mjs";

import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const createPostSchema = z.object({
  title: z.string().trim().min(1).max(100),
  content: z.string().trim().min(1).max(5000),
});

export const handler = middy(async (event) => {
  const username = event.user?.username ?? null;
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
  .use(optionalAuth())
  .use(errorHandler());
