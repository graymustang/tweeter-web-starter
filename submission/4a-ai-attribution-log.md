# AI Attribution Log

## Milestone 4A: Data Access Layer

## 2026-11-21: tweeter-server/src/model/service/AuthorizationService.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Implement authentication token validation and session expiration.
- Review: Reviewed how tokens are validated, refreshed, and rejected when expired.

## 2026-11-21: tweeter-server/src/model/dao/

- Tool: AI assistant in VS Code. (Codex)
- Task: Help design the DAO interfaces for users, authentication tokens, follows, statuses, feeds, and images.
- Review: Reviewed the interfaces to make sure they were database agnostic and contained the methods needed by the services.

## 2026-11-21: tweeter-server/src/model/dao/dynamo/DynamoUserDao.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Assist with implementing methods for storing and retrieving users from DynamoDB.
- Review: Reviewed the methods and how user information is stored and retrieved using aliases.

## 2026-11-21: tweeter-server/src/model/dao/dynamo/DynamoFollowDao.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Implement follower and followee database operations, including pagination and secondary index queries.
- Review: Reviewed how the partition keys and secondary index are used to retrieve followers and followees.

## 2026-11-21: tweeter-server/src/model/dao/dynamo/DynamoStatusDao.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Assist with storing user statuses and retrieving paginated stories from DynamoDB.
- Review: Reviewed how timestamps are used to retrieve statuses in the correct order.

## 2026-11-21: tweeter-server/src/model/dao/dynamo/DynamoFeedDao.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Implement methods for storing precomputed feeds and writing feed items in batches.
- Review: Reviewed the batch-writing implementation and DynamoDB's limit of 25 items per batch.

## 2026-11-21: tweeter-server/src/model/dao/dynamo/DynamoAuthTokenDao.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Implement methods for storing, retrieving, updating, and deleting authentication tokens.
- Review: Reviewed how authentication tokens are maintained in the database.

## 2026-11-21: tweeter-server/src/model/dao/DaoFactory.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Implement the Abstract Factory pattern to provide DAO objects to the service classes.
- Review: Reviewed how the factory ensures that the services are not dependent on DynamoDB.

## 2026-11-21: tweeter-server/src/model/dao/dynamo/S3ImageDao.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Implement profile image uploads to S3 using image data and the AWS SDK.
- Review: Reviewed how the image is converted, uploaded, and returned as a URL.

## 2026-11-21: tweeter-server/src/model/dao/dynamo/DynamoDBClient.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Create a shared DynamoDB client to avoid duplicating client initialization across DAO classes.
- Review: Reviewed how the client is shared and used by the DynamoDB implementations.

## 2026-11-21: tweeter-server/package.json

- Tool: AI assistant in VS Code. (Codex)
- Task: Identify the necessary AWS SDK dependencies and bcryptjs packages for the milestone.
- Review: Checked the dependencies to make sure they were needed and compatible with AWS Lambda.

## 2026-11-22: tweeter-server/src/lambda/withErrorMapping.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Assist with handling server exceptions and mapping errors to appropriate API responses while reducing duplicate error-handling logic.
- Review: Reviewed how authentication failures and other server errors are returned to the client.

## 2026-11-23: tweeter-server/src/model/service/UserService.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Replace FakeData with DAO calls and implement password hashing, registration, login, and logout.
- Review: Reviewed how bcryptjs hashes passwords and verifies login credentials without storing plain-text passwords.

## 2026-11-23: tweeter-server/src/model/service/FollowService.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Replace hard-coded data with DAO calls for following, unfollowing, and retrieving follower and followee information.
- Review: Reviewed the service methods to ensure they use the DAO interfaces instead of directly accessing DynamoDB.

## 2026-11-23: tweeter-server/src/model/service/StatusService.ts

- Tool: AI assistant in VS Code. (Codex)
- Task: Implement status posting and precompute feeds by distributing new statuses to the user's followers.
- Review: Reviewed how statuses are stored in the story table and distributed to individual feeds.

## 2026-11-23: tweeter-server/template.yaml

- Tool: AI assistant in VS Code. (Codex)
- Task: Configure DynamoDB tables, partition keys, sort keys, secondary indexes, and Lambda permissions.
- Review: Reviewed the database structure and provisioned capacity to avoid unnecessary AWS charges.
