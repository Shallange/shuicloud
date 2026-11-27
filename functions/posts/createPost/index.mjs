import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { z } from "zod";
import { createPost } from "../../../services/posts.mjs";
import { optionalAuth } from "../../../middlewares/auth.mjs";
import { validateBody } from "../../../middlewares/validate.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const createPostSchema = z.object({
  title: z.string().trim().min(1).max(100),
  content: z.string().trim().min(1).max(5000),
});

export const handler = middy(async (event) => {
  const username = event.user?.username ?? null;

  const { title, content } = event.body;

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
  .use(optionalAuth())
  .use(httpJsonBodyParser())
  .use(validateBody(createPostSchema))
  .use(errorHandler());
