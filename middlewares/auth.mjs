import jwt from "jsonwebtoken";
import { getJwtSecret } from "../services/jwtSecret.mjs";

function unauthorized() {
  const error = new Error("Unauthorized");
  error.statusCode = 401;
  return error;
}

async function verifyAuth(event, required) {
  const authorization = event.headers?.authorization;

  if (authorization === undefined) {
    if (required) {
      throw unauthorized();
    }

    event.user = null;
    return;
  }

  if (!authorization.startsWith("Bearer ")) {
    throw unauthorized();
  }

  const token = authorization.slice(7);

  if (!token || token.includes(" ")) {
    throw unauthorized();
  }

  const secret = await getJwtSecret();

  let decoded;

  try {
    decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });
  } catch {
    throw unauthorized();
  }

  if (
    typeof decoded !== "object" ||
    decoded === null ||
    typeof decoded.username !== "string" ||
    !decoded.username
  ) {
    throw unauthorized();
  }

  event.user = { username: decoded.username };
}

export function requireAuth() {
  return {
    before: async (request) => {
      await verifyAuth(request.event, true);
    },
  };
}

export function optionalAuth() {
  return {
    before: async (request) => {
      await verifyAuth(request.event, false);
    },
  };
}