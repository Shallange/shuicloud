import { ScanCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "./db.mjs";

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
