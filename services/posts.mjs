import { ScanCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "./db.mjs";

export const getAllPosts = async () => {
  const { Items } = await db.send(
    new ScanCommand({
      TableName: process.env.POSTS_TABLE,
    })
  );

  return Items ?? [];
};