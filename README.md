# ShuiCloud

ShuiCloud is a serverless REST API for a digital message board.

## Architecture

![ShuiCloud AWS Architecture](docs/architecture.png)

## Features

Registered users can:

- Create an account and log in
- Create, update and delete their own posts
- Comment on posts

Guests can:

- Create posts without an account

All users can:

- View posts and comments
- Filter posts by username

## Live API

Base URL: https://mwoxr52lf5.execute-api.eu-north-1.amazonaws.com

Try the API: https://mwoxr52lf5.execute-api.eu-north-1.amazonaws.com/posts

## Tech Stack

- Node.js (JavaScript ES Modules)
- AWS Lambda & API Gateway
- Amazon DynamoDB
- AWS Systems Manager Parameter Store
- Serverless Framework
- Middy
- Zod
- bcryptjs & JWT

## API Endpoints

| Method | Endpoint                   | Access                 |
| ------ | -------------------------- | ---------------------- |
| POST   | `/auth/register`           | Public                 |
| POST   | `/auth/login`              | Public                 |
| GET    | `/posts`                   | Public                 |
| GET    | `/posts/{postId}`          | Public                 |
| POST   | `/posts`                   | Public / Authenticated |
| PUT    | `/posts/{postId}`          | Post owner             |
| DELETE | `/posts/{postId}`          | Post owner             |
| GET    | `/posts/{postId}/comments` | Public                 |
| POST   | `/posts/{postId}/comments` | Authenticated          |

Posts can also be filtered using `GET /posts?username=...`.

Protected endpoints require an `Authorization: Bearer <token>` header.

## Setup & Deployment

### Prerequisites

- Node.js 24
- AWS CLI with configured credentials
- Serverless Framework v4 (account required)
- OpenSSL

### Installation

Clone the repository and install dependencies:

```bash
git clone https://github.com/Shallange/shuicloud.git
cd shuicloud
npm install
```

### Configuration

Create a `local.yml` file in the project root:

```yaml
org: your-serverless-org
```

Log in to Serverless Framework before deploying:

```bash
serverless login
```

### JWT Secret

Generate a JWT secret and store it in AWS Systems Manager Parameter Store:

```bash
aws ssm put-parameter \
  --name "/shuicloud/dev/jwt-secret" \
  --type "SecureString" \
  --value "$(openssl rand -hex 32)" \
  --region eu-north-1
```

### Deployment

Deploy the API using Serverless Framework:

```bash
serverless deploy
```

The API is deployed to AWS in the `eu-north-1` region using the `dev` stage.

## Testing

The API has been tested using Insomnia against the deployed AWS endpoints.

Tests cover authentication, post management, guest posts, comments, input validation and authorization.

The API specification and expected responses are available in the [examination repository](https://github.com/fu-cloud-ma25/exam-individuell/blob/main/api-spec.md).
