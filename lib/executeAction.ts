import { AuthError } from "next-auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";

type Options<T> = {
  actionFn: () => Promise<T>;
  successMessage?: string;
};

const executeAction = async <T>({
  actionFn,
  successMessage = "The actions was successful",
}: Options<T>): Promise<{ success: boolean; message: string }> => {
  try {
    await actionFn();

    return {
      success: true,
      message: successMessage,
    };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    if (error instanceof Error) {
      if (error.cause == "CustomError") {
        return {
          success: false,
          message: error.message,
        };
      }
    }

    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return {
            success: false,
            message: "Invalid credentials",
          };
        case "CallbackRouteError":
          return {
            success: false,
            message: error.cause?.err?.message || "Invalid credentials",
          };
        default:
          return {
            success: false,
            message: "An authentication error occurred",
          };
      }
    }

    return {
      success: false,
      message: "An unexpected error occurred",
    };
  }
};

export { executeAction };
