import { getPostById } from "../../../services/posts.mjs";
import middy from "@middy/core";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";

export const handler = middy(async (event) => {
  const postId = event.pathParameters?.postId;

  const post = await getPostById(postId);

  if (!post) {
    return {
      statusCode: 404,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ error: "Post not found" }),
    };
  }

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(post),
  };
})
  .use(errorHandler());
