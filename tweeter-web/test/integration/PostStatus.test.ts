/** @jest-environment node */
import { ServerFacade } from "../../src/network/ServerFacade";
import { StatusService } from "../../src/model.service/StatusService";
import { PostStatusPresenter, type PostStatusView } from "../../src/presenter/PostStatusPresenter";

describe("Post status integration", () => {
  it("posts through the presenter and appends every status detail to the author's story", async () => {
    const facade = new ServerFacade();
    const alias = `@m4b-${Date.now()}`;
    const [registeredUser] = await facade.register({
      firstName: "Milestone",
      lastName: "Tester",
      alias,
      password: "integration-test-password",
      //Small png signature
      imageBytes: [137, 80, 78, 71, 13, 10, 26, 10],
      imageFileExtension: "png",
    });
    const [user, token] = await facade.login({ alias, password: "integration-test-password" });
    const success = jest.fn();
    const view: PostStatusView = {
      setLoading: jest.fn(),
      displayInfoMessage: jest.fn(() => "posting"),
      deleteMessage: jest.fn(),
      displaySuccessMessage: success,
      displayErrorMessage: jest.fn(),
      clearStatus: jest.fn(),
    };
    const presenter = new PostStatusPresenter(view);
    const post = `Milestone 4B integration ${Date.now()}`;
    await presenter.postStatus(post, token, user);

    expect(success).toHaveBeenCalledWith("Successfully Posted!");
    const [story] = await new StatusService().loadMoreStoryItems(token, registeredUser.alias, 10, null);
    expect(story[0]).toMatchObject({
      post,
      timestamp: expect.any(Number),
      user: { alias: registeredUser.alias, firstName: registeredUser.firstName, lastName: registeredUser.lastName },
    });
  }, 30_000);
});
