import { z } from "zod";

const postIdSchema = z.string().uuid();

export function validateBody(schema) {
  return {
    before: async (request) => {
      const result = schema.safeParse(request.event.body);

      if (!result.success) {
        const error = new Error("Invalid request body");
        error.statusCode = 400;
        throw error;
      }

      request.event.body = result.data;
    },
  };
}

export function validatePathId() {
  return {
    before: async (request) => {
      const result = postIdSchema.safeParse(
        request.event.pathParameters?.postId,
      );

      if (!result.success) {
        const error = new Error("Invalid post ID");
        error.statusCode = 400;
        throw error;
      }
    },
  };
}

export function validateQuery(schema) {
  return {
    before: async (request) => {
      const result = schema.safeParse(
        request.event.queryStringParameters ?? {},
      );

      if (!result.success) {
        const error = new Error("Invalid query parameters");
        error.statusCode = 400;
        throw error;
      }

      request.event.queryStringParameters = result.data;
    },
  };
}