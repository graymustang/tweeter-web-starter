import { Status, User } from "tweeter-shared";
import { getDaoFactory } from "../../model/dao/DaoFactoryProvider";

interface WriteMessage { aliases: string[]; status: { post: string; timestamp: number; user: { alias: string; firstName: string; lastName: string; imageUrl: string } } }

export const handler = async (event: { Records: Array<{ body: string }> }): Promise<void> => {
  for (const record of event.Records) {
    const message = JSON.parse(record.body) as WriteMessage;
    const author = message.status.user;
    await getDaoFactory().getFeedDao().addToFeeds(message.aliases, new Status(message.status.post, new User(author.firstName, author.lastName, author.alias, author.imageUrl), message.status.timestamp));
  }
};
