import { getPostById } from "../services/posts.mjs";

export function authorizePostOwner() {
  return {
    before: async (request) => {
      const { event } = request;

      const postId = event.pathParameters.postId;
      const post = await getPostById(postId);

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
