import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { z } from "zod";
import { updatePost } from "../../../services/posts.mjs";
import { requireAuth } from "../../../middlewares/auth.mjs";
import { authorizePostOwner } from "../../../middlewares/authorizePostOwner.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";
import { validateBody, validatePathId } from "../../../middlewares/validate.mjs";

const updatePostSchema = z.object({
  title: z.string().trim().min(1).max(100),
  content: z.string().trim().min(1).max(5000),
});

export const handler = middy(async (event) => {
  const username = event.user.username;
  const postId = event.pathParameters.postId;

  const { title, content } = event.body;

  try {
    const post = await updatePost(postId, title, content, username);

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: "Post updated successfully",
        post,
      }),
    };
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      const notFound = new Error("Post not found");
      notFound.statusCode = 404;
      throw notFound;
    }

    throw error;
  }
})
  .use(requireAuth())
  .use(httpJsonBodyParser())
  .use(validatePathId())
  .use(authorizePostOwner())
  .use(validateBody(updatePostSchema))
  .use(errorHandler());
