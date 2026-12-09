/** @jest-environment node */
import { ServerFacade } from "../../src/network/ServerFacade";
import { StatusService } from "../../src/model.service/StatusService";
import { PostStatusPresenter, type PostStatusView } from "../../src/presenter/PostStatusPresenter";
import { anything, instance, mock, verify, when } from "@typestrong/ts-mockito";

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
    const mockView = mock<PostStatusView>();
    when(mockView.displayInfoMessage(anything())).thenReturn("posting");
    const presenter = new PostStatusPresenter(instance(mockView));
    const post = `Milestone 4B integration ${Date.now()}`;
    const timestamp = Date.now();
    jest.spyOn(Date, "now").mockReturnValue(timestamp);
    try {
      await presenter.postStatus(post, token, user);
    } finally {
      jest.restoreAllMocks();
    }

    verify(mockView.displaySuccessMessage("Successfully Posted!")).once();
    verify(mockView.displayErrorMessage(anything())).never();
    const [story] = await new StatusService().loadMoreStoryItems(token, registeredUser.alias, 10, null);
    expect(story.length).toBeGreaterThan(0);
    expect(story[0]).toMatchObject({
      post,
      timestamp,
      user: {
        alias: registeredUser.alias,
        firstName: registeredUser.firstName,
        lastName: registeredUser.lastName,
        imageUrl: registeredUser.imageUrl,
      },
    });
  }, 30_000);
});
