import { Status } from "tweeter-shared";
import type { DaoFactory } from "../dao/DaoFactory";
import { AuthorizationService } from "./AuthorizationService";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

const sqs = new SQSClient({});

export class StatusService {
  private readonly authorizationService: AuthorizationService;

  public constructor(private readonly daoFactory: DaoFactory) {
    this.authorizationService = new AuthorizationService(daoFactory);
  }

  public async loadMoreFeedItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null,
  ): Promise<[Status[], boolean]> {
    const authenticatedAlias = await this.authorizationService.authorize(token);
    if (authenticatedAlias !== userAlias) throw new Error("unauthorized: You can only load your own feed");
    return this.daoFactory.getFeedDao().getFeedItems(userAlias, pageSize, lastItem?.timestamp ?? null);
  }

  public async loadMoreStoryItems(
    token: string,
    userAlias: string,
    pageSize: number,
    lastItem: Status | null,
  ): Promise<[Status[], boolean]> {
    await this.authorizationService.authorize(token);
    return this.daoFactory.getStatusDao().getStoryItems(userAlias, pageSize, lastItem?.timestamp ?? null);
  }

  public async postStatus(token: string, userAlias: string, post: string, timestamp: number): Promise<void> {
    const authenticatedAlias = await this.authorizationService.authorize(token);
    if (authenticatedAlias !== userAlias) throw new Error("unauthorized: You can only post as your own account");

    const user = await this.daoFactory.getUserDao().getUser(authenticatedAlias);
    if (!user) throw new Error("unauthorized: The authenticated account no longer exists");
    if (!post.trim()) throw new Error("bad-request: A status cannot be empty");

    const status = new Status(post, user, Number.isFinite(timestamp) ? timestamp : Date.now());
    await this.daoFactory.getStatusDao().postStatus(status);
    const queueUrl = process.env.FEED_UPDATE_QUEUE_URL;
    if (!queueUrl) throw new Error("internal-server-error: Feed update queue is not configured");
    await sqs.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: JSON.stringify({ authorAlias: authenticatedAlias, status: { post: status.post, timestamp: status.timestamp, user: status.user.dto } }) }));
  }
}
