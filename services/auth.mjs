import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createUser, getUserByUsername } from "./users.mjs";
import { getJwtSecret } from "./jwtSecret.mjs";

export async function registerUser(username, password) {
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await createUser(username, passwordHash);
  } catch (error) {
    if (error.name === "ConditionalCheckFailedException") {
      const conflict = new Error("Username already exists");
      conflict.statusCode = 409;
      throw conflict;
    }

    throw error;
  }

  return { username };
}

export async function loginUser(username, password) {
  const user = await getUserByUsername(username);

  if (!user) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash);

  if (!isValidPassword) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  const secret = await getJwtSecret();

  const token = jwt.sign(
    { username: user.username },
    secret,
    {
      algorithm: "HS256",
      expiresIn: "1h",
    },
  );

  return {
    token,
    username: user.username,
  };
}