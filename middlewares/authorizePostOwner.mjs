import { getPostById } from "../services/posts.mjs";
import { z } from "zod";

const postIdSchema = z.string().uuid();

export function authorizePostOwner() {
  return {
    before: async (request) => {
      const { event } = request;

      const postIdResult = postIdSchema.safeParse(
        event.pathParameters?.postId,
      );

      if (!postIdResult.success) {
        const error = new Error("Invalid post ID");
        error.statusCode = 400;
        throw error;
      }

      const post = await getPostById(postIdResult.data);

      if (!post) {
        const error = new Error("Post not found");
        error.statusCode = 404;
        throw error;
      }

      if (post.isGuest !== false || post.username !== event.user.username) {
        const error = new Error("Forbidden");
        error.statusCode = 403;
        throw error;
      }
    },
  };
}
