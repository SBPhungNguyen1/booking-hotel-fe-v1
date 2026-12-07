import { toast } from "@/components/ui/toast";
import { ApiError } from "@/lib/errors";

export function showErrorToast(error: unknown) {
  if (error instanceof ApiError) {
    toast.add({
      type: "error",
      description: error.message,
      priority: "high",
    });
    return;
  }

  if (error instanceof Error) {
    toast.add({
      type: "error",
      description: error.message,
      priority: "high",
    });
    return;
  }

  toast.add({
    type: "error",
    description: "Unknown error",
    priority: "high",
  });
}
