import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateUserStatus, userKeys } from "@/entities/user";
import { useFeatureFlag } from "@/shared/feature-flags";
import type { User, UserStatus } from "@/shared/types";
import { Select, useToast } from "@/shared/ui";

export function UserStatusSelect({ user }: { user: User }) {
  const enabled = useFeatureFlag("userSuspension");
  const queryClient = useQueryClient();
  const { notify } = useToast();
  const mutation = useMutation({
    mutationFn: (status: UserStatus) => updateUserStatus(user.id, status),
    onMutate: async (status) => {
      await queryClient.cancelQueries({ queryKey: userKeys.detail(user.id) });
      const previous = queryClient.getQueryData<User>(userKeys.detail(user.id));
      queryClient.setQueryData<User>(userKeys.detail(user.id), (current) =>
        current ? { ...current, status } : current,
      );
      return { previous };
    },
    onError: (_error, _status, context) => {
      queryClient.setQueryData(userKeys.detail(user.id), context?.previous);
      notify("Status update failed", "error");
    },
    onSuccess: () => notify("User status updated"),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: userKeys.all });
      void queryClient.invalidateQueries({ queryKey: userKeys.detail(user.id) });
    },
  });
  return (
    <Select
      label="Account status"
      value={user.status}
      disabled={!enabled || mutation.isPending}
      onChange={(event) => mutation.mutate(event.target.value as UserStatus)}
    >
      <option value="active">Active</option>
      <option value="invited">Invited</option>
      <option value="suspended">Suspended</option>
    </Select>
  );
}
