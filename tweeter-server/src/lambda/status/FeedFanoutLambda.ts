import { SQSClient, SendMessageBatchCommand } from "@aws-sdk/client-sqs";
import type { UserDto } from "tweeter-shared";
import { getDaoFactory } from "../../model/dao/DaoFactoryProvider";

const sqs = new SQSClient({});
interface FanoutMessage { authorAlias: string; status: { post: string; timestamp: number; user: UserDto } }

export const handler = async (event: { Records: Array<{ body: string }> }): Promise<void> => {
  const factory = getDaoFactory();
  const targetQueue = process.env.FEED_WRITE_QUEUE_URL;
  if (!targetQueue) throw new Error("FEED_WRITE_QUEUE_URL is not configured");
  for (const record of event.Records) {
    const message = JSON.parse(record.body) as FanoutMessage;
    let cursor: string | null = null;
    let more = true;
    let batch: Array<{ Id: string; MessageBody: string }> = [];
    let batchNumber = 0;

    const sendBatch = async (): Promise<void> => {
      if (batch.length === 0) return;
      const response = await sqs.send(new SendMessageBatchCommand({ QueueUrl: targetQueue, Entries: batch }));
      if (response.Failed?.length) {
        throw new Error(`Failed to enqueue ${response.Failed.length} feed-write messages`);
      }
      batch = [];
    };

    while (more) {
      // Table already has the follower aliase. don't load every follower's
      // profile from the users table just to distribute a feed item
      const [followerAliases, hasMore] = await factory.getFollowDao().getFollowerAliases(message.authorAlias, 1000, cursor);
      if (followerAliases.length === 0 && hasMore) throw new Error("Follower pagination did not advance");
      for (let i = 0; i < followerAliases.length; i += 25) {
        batch.push({
          Id: `m${batchNumber++}`,
          MessageBody: JSON.stringify({ aliases: followerAliases.slice(i, i + 25), status: message.status }),
        });
        if (batch.length === 10) await sendBatch();
      }
      cursor = followerAliases.at(-1) ?? cursor;
      more = hasMore;
    }
    await sendBatch();
  }
};
