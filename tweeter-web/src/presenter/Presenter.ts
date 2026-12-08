export interface View {
  displayErrorMessage: (message: string) => void;
}

export interface MessageView extends View {
  displayInfoMessage: (message: string, duration?: number) => string;
  deleteMessage: (messageId: string) => void;
}

export const friendlyErrorMessage = (error: unknown, operationDescription: string): string => {
  const message = error instanceof Error ? error.message : String(error);
  const detail = message.replace(/^(bad-request|unauthorized|internal-server-error):\s*/i, "").trim().toLowerCase();

  if (detail.includes("invalid alias or password")) return "The alias or password is incorrect.";
  if (detail.includes("valid, active authentication token") || detail.includes("token is no longer active")) {
    return "Your session has expired. Please sign in again.";
  }
  if (detail.includes("already registered")) return "An account with that alias already exists.";
  if (detail.includes("name, alias") && detail.includes("image")) {
    return "Please complete all required fields and choose a profile image.";
  }
  if (detail.includes("status cannot be empty")) return "Please write something before posting.";
  if (detail.includes("cannot follow themselves")) return "You can't follow yourself.";
  if (detail.includes("user not found")) return "We couldn't find that user.";
  if (detail.includes("valid image extension") || detail.includes("unsupported profile image type")) {
    return "Please choose a supported image file.";
  }

  return `We couldn't ${operationDescription}. Please try again.`;
};

export abstract class Presenter<V extends View> {
  protected constructor(protected readonly view: V) {}

  protected async doFailureReportingOperation(
    operation: () => Promise<void>,
    operationDescription: string,
    onFailure?: (error: unknown) => void,
  ): Promise<void> {
    try {
      await operation();
    } catch (error) {
      if (onFailure) {
        onFailure(error);
      } else {
        this.view.displayErrorMessage(
          friendlyErrorMessage(error, operationDescription),
        );
      }
    }
  }
}
