import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { z } from "zod";

import { getPostById } from "../../../services/posts.mjs";
import { createComment } from "../../../services/comments.mjs";

import { requireAuth } from "../../../middlewares/auth.mjs";
import { validateBody, validatePathId } from "../../../middlewares/validate.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";


const commentSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});

export const handler = middy(async (event) => {
  const postId = event.pathParameters.postId;
  const username = event.user.username;
  const { content } = event.body;

  const post = await getPostById(postId);

  if (!post) {
    const error = new Error("Post not found");
    error.statusCode = 404;
    throw error;
  }

  const comment = await createComment(postId, username, content);

  return {
    statusCode: 201,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: "Comment created successfully",
      comment,
    }),
  };
})
  .use(requireAuth())
  .use(httpJsonBodyParser())
  .use(validatePathId())
  .use(validateBody(commentSchema))
  .use(errorHandler());