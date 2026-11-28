import { SSMClient, GetParameterCommand } from "@aws-sdk/client-ssm";

const ssm = new SSMClient({ region: "eu-north-1" });

export async function getJwtSecret() {
  const response = await ssm.send(
    new GetParameterCommand({
      Name: process.env.JWT_SECRET_PARAMETER,
      WithDecryption: true,
    }),
  );

  const secret = response.Parameter?.Value;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return secret;
}