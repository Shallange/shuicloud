import middy from "@middy/core";

import { getPostById } from "../../../services/posts.mjs";
import { getCommentsByPostId } from "../../../services/comments.mjs";

import { validatePathId } from "../../../middlewares/validate.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";

export const handler = middy(async (event) => {
  const postId = event.pathParameters.postId;

  const post = await getPostById(postId);

  if (!post) {
    const error = new Error("Post not found");
    error.statusCode = 404;
    throw error;
  }

  const comments = await getCommentsByPostId(postId);

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(comments),
  };
})
  .use(validatePathId())
  .use(errorHandler());