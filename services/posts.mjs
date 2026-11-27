import { ScanCommand, GetCommand, PutCommand, UpdateCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "./db.mjs";
import { randomUUID } from "node:crypto";

export const getAllPosts = async (username) => {
  const posts = [];
  let lastKey;

  do {
    const { Items, LastEvaluatedKey } = await db.send(
      new ScanCommand({
        TableName: process.env.POSTS_TABLE,
        ...(lastKey && { ExclusiveStartKey: lastKey }),
      }),
    );

    posts.push(...(Items ?? []));
    lastKey = LastEvaluatedKey;
  } while (lastKey);

  const filteredPosts = username
    ? posts.filter((post) => post.username === username)
    : posts;

  return filteredPosts.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const getPostById = async (postId) => {
    const { Item } = await db.send(
        new GetCommand({
            TableName: process.env.POSTS_TABLE,
            Key: {
                id: postId,
            },
        }),
    );
    return Item;
};

export async function createPost(title, content, username) {
  const now = new Date().toISOString();
  const isGuest = username === null;

  if (isGuest) {
    username = `guest-${randomUUID().slice(0, 8)}`;
  }

  const post = {
    id: randomUUID(),
    title,
    content,
    username,
    isGuest,
    createdAt: now,
    updatedAt: now,
  };

  await db.send(
    new PutCommand({
      TableName: process.env.POSTS_TABLE,
      Item: post,
      ConditionExpression: "attribute_not_exists(id)",
    }),
  );

  return post;
}

export async function updatePost(postId, title, content, username) {
  const response = await db.send(
    new UpdateCommand({
      TableName: process.env.POSTS_TABLE,
      Key: {
        id: postId,
      },
      UpdateExpression:
        "SET title = :title, #content = :content, updatedAt = :updatedAt",
      ConditionExpression:
        "attribute_exists(id) AND username = :username AND isGuest = :isGuest",
      ExpressionAttributeNames: {
        "#content": "content",
      },
      ExpressionAttributeValues: {
        ":title": title,
        ":content": content,
        ":isGuest": false,
        ":updatedAt": new Date().toISOString(),
        ":username": username,
      },
      ReturnValues: "ALL_NEW",
    }),
  );

  return response.Attributes;
}

export async function deletePost(postId, username) {
  await db.send(
    new DeleteCommand({
      TableName: process.env.POSTS_TABLE,
      Key: {
        id: postId,
      },
      ConditionExpression:
        "attribute_exists(id) AND username = :username AND isGuest = :isGuest",
      ExpressionAttributeValues: {
        ":username": username,
        ":isGuest": false,
      },
    }),
  );
}