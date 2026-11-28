import { getAllPosts } from "../../../services/posts.mjs";
import middy from "@middy/core";
import { errorHandler } from "../../../middlewares/errorHandler.mjs";
import { z } from "zod";
import { validateQuery } from "../../../middlewares/validate.mjs";

const querySchema = z.object({
  username: z.string().trim().min(1).max(30).optional(),
});

export const handler = middy(async (event) => {
  const username = event.queryStringParameters?.username;
  const posts = await getAllPosts(username);

  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(posts),
  };
})
  .use(validateQuery(querySchema))
  .use(errorHandler());
