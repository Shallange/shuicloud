import { randomUUID } from "node:crypto";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "./db.mjs";

export async function createComment(postId, username, content) {
  const comment = {
    id: randomUUID(),
    postId,
    username,
    content,
    createdAt: new Date().toISOString(),
  };

  await db.send(
    new PutCommand({
      TableName: process.env.COMMENTS_TABLE,
      Item: comment,
    }),
  );

  return comment;
}