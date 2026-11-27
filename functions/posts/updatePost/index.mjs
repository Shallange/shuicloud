import middy from "@middy/core";
import httpJsonBodyParser from "@middy/http-json-body-parser";
import { z } from "zod";
import { updatePost } from "../../../services/posts.mjs";
import { requireAuth } from "../../../middlewares/auth.mjs";
import { authorizePostOwner } from "../../../middlewares/authorizePostOwner.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const updatePostSchema = z.object({
  title: z.string().trim().min(1).max(100),
  content: z.string().trim().min(1).max(5000),
});

const postIdSchema = z.string().uuid();

export const handler = middy(async (event) => {
  const username = event.user.username;

  const postIdResult = postIdSchema.safeParse(event.pathParameters?.postId);

  if (!postIdResult.success) {
    const error = new Error("Invalid post ID");
    error.statusCode = 400;
    throw error;
  }

  const result = updatePostSchema.safeParse(event.body);

  if (!result.success) {
    const error = new Error("Invalid post data");
    error.statusCode = 400;
    throw error;
  }

  const { title, content } = result.data;

  try {
    const post = await updatePost(postIdResult.data, title, content, username);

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
  .use(httpJsonBodyParser())
  .use(requireAuth())
  .use(authorizePostOwner())
  .use(errorHandler());
