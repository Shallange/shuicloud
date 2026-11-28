import { randomUUID } from "node:crypto";
import { PutCommand, QueryCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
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

export async function deleteCommentsByPostId(postId) {
  let lastKey;

  do {
    const result = await db.send(
      new QueryCommand({
        TableName: process.env.COMMENTS_TABLE,
        KeyConditionExpression: "postId = :postId",
        ExpressionAttributeValues: {
          ":postId": postId,
        },
        ProjectionExpression: "postId, id",
        ExclusiveStartKey: lastKey,
      }),
    );

    const comments = result.Items ?? [];

    for (let i = 0; i < comments.length; i += 25) {
      let pending = comments.slice(i, i + 25).map((comment) => ({
        DeleteRequest: {
          Key: {
            postId: comment.postId,
            id: comment.id,
          },
        },
      }));

      while (pending.length > 0) {
        const response = await db.send(
          new BatchWriteCommand({
            RequestItems: {
              [process.env.COMMENTS_TABLE]: pending,
            },
          }),
        );

        pending =
          response.UnprocessedItems?.[process.env.COMMENTS_TABLE] ?? [];

        if (pending.length > 0) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
      }
    }

    lastKey = result.LastEvaluatedKey;
  } while (lastKey);
}
