import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "./db.mjs";

export const getAllPosts = async (username) => {
  const { Items } = await db.send(
    new ScanCommand({
      TableName: process.env.POSTS_TABLE,
    })
  );

  const posts = Items ?? [];
  
  const filteredPosts = username
    ? posts.filter((post) => post.username === username)
    : posts;

  return filteredPosts.sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
    );
};