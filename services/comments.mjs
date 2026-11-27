import { randomUUID } from "node:crypto";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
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

export async function getCommentsByPostId(postId) {
  const result = await db.send(
    new QueryCommand({
      TableName: process.env.COMMENTS_TABLE,
      KeyConditionExpression: "postId = :postId",
      ExpressionAttributeValues: {
        ":postId": postId,
      },
    }),
  );

  return (result.Items ?? []).sort(
    (a, b) => a.createdAt.localeCompare(b.createdAt),
  );
}