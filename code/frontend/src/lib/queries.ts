import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import type { ExtractedItem } from "@/lib/types";
import { chatService } from "@/services/chat-service";

export const itemsQuery = queryOptions({ queryKey: ["items"], queryFn: chatService.getItems });
export const chatsQuery = queryOptions({ queryKey: ["chats"], queryFn: chatService.getChats });
export const activityQuery = queryOptions({
  queryKey: ["activity"],
  queryFn: chatService.getActivity,
});

/** Marks an item completed or pending, updating lists immediately. */
export function useToggleItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      chatService.setItemCompleted(id, completed),
    onMutate: async ({ id, completed }) => {
      await queryClient.cancelQueries({ queryKey: itemsQuery.queryKey });
      const previous = queryClient.getQueryData(itemsQuery.queryKey);
      queryClient.setQueryData(itemsQuery.queryKey, (items: ExtractedItem[] | undefined) =>
        items?.map((item) => (item.id === id ? { ...item, completed } : item)),
      );
      return { previous };
    },
    onSuccess: (item) => {
      toast.success(item.completed ? "Marked as completed" : "Moved back to pending", {
        description: item.title,
      });
    },
    onError: (error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(itemsQuery.queryKey, context.previous);
      toast.error("Couldn't update that item", { description: error.message });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: itemsQuery.queryKey });
      void queryClient.invalidateQueries({ queryKey: activityQuery.queryKey });
    },
  });
}
