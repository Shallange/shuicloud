import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { db } from "./db.mjs";

export const createUser = async (username, passwordHash) => {
  await db.send(
    new PutCommand({
      TableName: process.env.USERS_TABLE,
      Item: {
        username,
        passwordHash,
        createdAt: new Date().toISOString(),
      },
      ConditionExpression: "attribute_not_exists(username)",
    }),
  );
};