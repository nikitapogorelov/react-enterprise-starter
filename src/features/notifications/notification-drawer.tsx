import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { getNotifications, markNotificationRead, notificationKeys } from "@/entities/notification";
import type { Notification } from "@/shared/types";
import { Drawer, EmptyState, ErrorState, Skeleton } from "@/shared/ui";
import styles from "./notifications.module.css";

interface DrawerState {
  open: boolean;
  setOpen: (open: boolean) => void;
}
export const useNotificationDrawer = create<DrawerState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));

export function NotificationDrawer() {
  const { open, setOpen } = useNotificationDrawer();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: notificationKeys.all,
    queryFn: ({ signal }) => getNotifications(signal),
  });
  const mutation = useMutation({
    mutationFn: markNotificationRead,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.all });
      const previous = queryClient.getQueryData<Notification[]>(notificationKeys.all);
      queryClient.setQueryData<Notification[]>(notificationKeys.all, (current = []) =>
        current.map((item) => (item.id === id ? { ...item, read: true } : item)),
      );
      return { previous };
    },
    onError: (_error, _id, context) =>
      queryClient.setQueryData(notificationKeys.all, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: notificationKeys.all }),
  });
  return (
    <Drawer open={open} onClose={() => setOpen(false)} title="Notifications">
      {query.isLoading && (
        <div className={styles.list}>
          <Skeleton style={{ height: 90 }} />
          <Skeleton style={{ height: 90 }} />
        </div>
      )}
      {query.isError && (
        <ErrorState
          description="Notifications could not be loaded."
          onRetry={() => void query.refetch()}
        />
      )}
      {query.data?.length === 0 && (
        <EmptyState title="You're all caught up" description="New activity will appear here." />
      )}
      {query.data && (
        <div className={styles.list}>
          {query.data.map((item) => (
            <button
              key={item.id}
              className={`${styles.item} ${!item.read ? styles.unread : ""}`}
              onClick={() => !item.read && mutation.mutate(item.id)}
            >
              <strong>{item.title}</strong>
              <p>{item.message}</p>
              <small>{item.createdAt}</small>
            </button>
          ))}
        </div>
      )}
    </Drawer>
  );
}
