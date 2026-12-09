# AI Attribution Log

## Milestone 4B: Asynchronous Feed Updates and Testing

**AI Usage Level 3 - Partner**

## 2026-12-04: tweeter-server/src/model/service/StatusService.ts

- **Tool:** Codex in VS Code.
- **Task:** Worked with AI to modify status posting so that the story
  item is persisted and feed updates are queued for asynchronous
  processing.
- **Review:** Reviewed the order of operations to ensure authentication
  and story persistence happen before enqueueing. I reviewed why the
  API should return without waiting for every follower's feed to update.

## 2026-12-05: FeedFanoutLambda.ts and FeedWriteLambda.ts

- **Tool:** Codex in VS Code.
- **Task:** Used AI to help implement the two stages of asynchronous
  feed processing, including follower pagination and batch writes.
- **Review:** Reviewed how followers are divided into batches, how
  messages are passed between the two queues, and how statuses are
  reconstructed before being written to DynamoDB.

## 2026-12-06: template.yaml and AWS SDK package manifests

- **Tool:** Codex in VS Code.
- **Task:** Collaborated with AI to configure the two SQS queues,
  Lambda consumers, environment variables, permissions, and required
  SDK dependencies.
- **Review:** Reviewed how the Lambda functions communicate with the
  queues and why the permissions, batch sizes, and visibility
  timeouts are necessary.

## 2026-12-08: PostStatusPresenter.ts and PostStatus.test.ts

- **Tool:** Codex in VS Code.
- **Task:** Used AI to help implement the required success message
  and develop an integration test that registers and authenticates
  a user, posts through the presenter, and retrieves the user's story.
- **Review:** Compared the test against the milestone requirements
  and reviewed how it verifies the success message and persisted
  status information.

## 2026-12-08: tweeter-web/test/

- **Tool:** Codex in VS Code.
- **Task:** Updated the presenter unit test to expect the required
  success message and disabled legacy integration tests that depended
  on Milestone 3 fake users and authentication tokens. AI also
  assisted with providing image bytes for test user registration.
- **Review:** Reviewed the updated assertions and confirmed that the
  active integration test communicates with the real backend instead
  of relying on fake data.

## 2026-12-08: Presenter.ts and UserInfoPresenter.ts

- **Tool:** Codex in VS Code.
- **Task:** Worked with AI to replace raw exception text with
  understandable messages for authentication, validation, profile
  image errors, and unexpected failures.
- **Review:** Reviewed the proposed error messages to ensure users
  receive useful information without exposing unnecessary internal
  exception details.

## 2026-12-08: AWS Deployment

- **Tool:** Codex and ChatGPT.
- **Task:** Used AI to help troubleshoot SAM template validation,
  deprecated Node.js runtimes, Lambda dependencies, and deployment
  configuration.
- **My contribution:** Updated the configuration, ran the build and
  deployment commands, reviewed the CloudFormation change set, and
  approved the deployment.
- **Review:** Verified that the deployment added both SQS queues
  and their Lambda consumers without unexpectedly removing existing
  database tables.

## 2026-12-08: scripts/populateFollowers.cjs

- **Tool:** ChatGPT.
- **Task:** AI helped generate a script that creates 10,000 test
  users and follower relationships using DynamoDB batch writes.
- **My contribution:** Configured the DynamoDB capacity settings,
  selected my existing account as the target user, ran the script,
  and investigated an error caused by an incorrect alias format.
  I corrected the alias and successfully populated the database.
- **Review:** Verified that my account displayed 10,011 followers
  and restored the temporarily increased write capacity settings.

## 2026-12-08: FollowDao.ts, DynamoFollowDao.ts,
## FeedFanoutLambda.ts, and template.yaml

- **Tool:** Codex and ChatGPT.
- **Task:** Collaborated with AI to investigate and improve the
  performance of the asynchronous feed processing system.
- **My contribution:** Performed a warmup test, monitored the SQS
  queues, and collected CloudWatch logs showing that the fanout
  Lambda was timing out after 30 seconds. I provided those results
  to AI to help identify the bottleneck.
- **Solution:** AI suggested querying follower aliases directly
  instead of retrieving every follower's complete user profile.
  Additional changes included batching SQS messages and adjusting
  the Lambda memory, timeout, and queue visibility timeout.
- **Review:** Reviewed the updated follower retrieval process,
  deployed the changes, and verified that the fanout Lambda execution
  decreased from a 30-second timeout to approximately 1.69 seconds.

## 2026-12-08: tweeter-web/test/integration/PostStatus.test.ts

- **Tool:** Codex and ChatGPT.
- **Task:** Improved the integration test to use ts-mockito and
  verify all persisted status details, including the exact
  timestamp and profile image URL.
- **My contribution:** Reviewed different approaches to timestamp
  verification and used a Jest spy to provide a known timestamp.
  I also made sure that the original mock behavior was restored
  after posting.
- **Review:** Compared the completed test against every integration
  testing requirement and ran the tests against the deployed server.

