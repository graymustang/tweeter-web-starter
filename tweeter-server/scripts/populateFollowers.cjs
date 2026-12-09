const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");

const {DynamoDBDocumentClient,BatchWriteCommand,GetCommand,UpdateCommand} = require("@aws-sdk/lib-dynamodb");

const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");

const client = DynamoDBDocumentClient.from(
  new DynamoDBClient({ region: "us-east-1" })
);

const USERS_TABLE = "TweeterUsers";
const FOLLOWS_TABLE = "TweeterFollows";

const TARGET_ALIAS = "graymustang";
const TOTAL_USERS = 10000;
const BATCH_SIZE = 25;
const prefix = randomUUID().slice(0, 12);

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function batchWrite(tableName, items) {
  let requestItems = {
    [tableName]: items.map((item) => ({
      PutRequest: { Item: item },
    })),
  };
  let attempts = 0;

  while (Object.keys(requestItems).length > 0) {
    const result = await client.send(
      new BatchWriteCommand({
        RequestItems: requestItems,
      })
    );

    requestItems = result.UnprocessedItems || {};

    if (Object.keys(requestItems).length > 0) {
      attempts++;

      if (attempts > 10) {
        throw new Error("Batch retry limit reached");
      }

      await sleep(Math.min(100 * 2 ** attempts, 5000));
    }
  }
}

async function populate() {
  const target = await client.send(
    new GetCommand({
      TableName: USERS_TABLE,
      Key: { alias: TARGET_ALIAS },
      ConsistentRead: true,
    })
  );

  if (!target.Item) {
    throw new Error(`User ${TARGET_ALIAS} does not exist`);
  }

  const passwordHash = await bcrypt.hash(randomUUID(), 10);

  console.log(`Creating ${TOTAL_USERS} followers...`);
  console.log(`Test user prefix: @test_${prefix}_`);

  for (let i = 0; i < TOTAL_USERS; i += BATCH_SIZE) {
    const users = [];
    const follows = [];

    for (let j = i; j < Math.min(i + BATCH_SIZE, TOTAL_USERS); j++) {
      const alias = `@test_${prefix}_${j + 1}`;

      users.push({
        alias,
        firstName: "Test",
        lastName: `User${j + 1}`,
        imageUrl: target.Item.imageUrl || "",
        passwordHash,
        followerCount: 0,
        followeeCount: 1,
      });

      follows.push({
        followerAlias: alias,
        followeeAlias: TARGET_ALIAS,
      });
    }

    await batchWrite(USERS_TABLE, users);
    await batchWrite(FOLLOWS_TABLE, follows);

    if ((i + BATCH_SIZE) % 500 === 0) {
      console.log(`${i + BATCH_SIZE}/${TOTAL_USERS} completed`);
    }

    await sleep(175);
  }

  await client.send(
    new UpdateCommand({
      TableName: USERS_TABLE,
      Key: { alias: TARGET_ALIAS },
      UpdateExpression:
        "SET followerCount = if_not_exists(followerCount, :zero) + :count",
      ConditionExpression: "attribute_exists(alias)",
      ExpressionAttributeValues: {
        ":zero": 0,
        ":count": TOTAL_USERS,
      },
    })
  );

  console.log("Successfully created 10,000 followers!");
}

populate().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});