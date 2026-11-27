import middy from "@middy/core";
import { z } from "zod";
import { deletePost } from "../../../services/posts.mjs";
import { requireAuth } from "../../../middlewares/auth.mjs";
import { authorizePostOwner } from "../../../middlewares/authorizePostOwner.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";

const postIdSchema = z.string().uuid();

export const handler = middy(async (event) => {
  const username = event.user.username;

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
})
  .use(requireAuth())
  .use(authorizePostOwner())
  .use(errorHandler());
