import middy from "@middy/core";
import { deletePost } from "../../../services/posts.mjs";
import { requireAuth } from "../../../middlewares/auth.mjs";
import { authorizePostOwner } from "../../../middlewares/authorizePostOwner.mjs";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";
import { validatePathId } from "../../../middlewares/validate.mjs";
import { deleteCommentsByPostId } from "../../../services/comments.mjs";

export const handler = middy(async (event) => {
  const username = event.user.username;
  const postId = event.pathParameters.postId;

  try {
    await deletePost(postId, username);
    await deleteCommentsByPostId(postId);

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
  .use(validatePathId())
  .use(authorizePostOwner())
  .use(errorHandler());
