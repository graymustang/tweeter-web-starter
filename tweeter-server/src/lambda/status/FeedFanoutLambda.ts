import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";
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
    while (more) {
      const [followers, hasMore] = await factory.getFollowDao().getFollowers(message.authorAlias, 100, cursor);
      if (followers.length === 0 && hasMore) throw new Error("Follower pagination did not advance");
      for (let i = 0; i < followers.length; i += 25) {
        await sqs.send(new SendMessageCommand({ QueueUrl: targetQueue, MessageBody: JSON.stringify({ aliases: followers.slice(i, i + 25).map((f) => f.alias), status: message.status }) }));
      }
      cursor = followers.at(-1)?.alias ?? cursor;
      more = hasMore;
    }
  }
};
