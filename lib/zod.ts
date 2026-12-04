import { ZodError } from "zod";

interface CustomZodError {
  field: string;
  message: string;
}

export default function ConvertZodErrors(zodError: ZodError): CustomZodError[] {
  if (zodError.issues.length > 0) {
    return zodError.issues.map((issue) => {
      return {
        field: issue.path.join("."),
        message: issue.message,
      };
    });
  }
  return [];
}
