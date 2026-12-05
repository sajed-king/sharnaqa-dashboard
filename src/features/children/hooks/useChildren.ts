import {
  skipToken,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  createChild,
  deleteChild,
  getChild,
  getChildren,
  updateChild,
} from "../services/ChiledServices";
import type { UpdateChildRequest } from "../types/child";

export const CHILDREN_QUERY_KEY = ["children"] as const;

export function useChildren() {
  return useQuery({
    queryKey: CHILDREN_QUERY_KEY,

    queryFn: getChildren,
  });
}

export function useChild(id: number | null) {
  return useQuery({
    queryKey: [...CHILDREN_QUERY_KEY, id],
    queryFn: id === null ? skipToken : () => getChild(id),
  });
}

export function useChildActions() {
  const queryClient = useQueryClient();
  const refreshChildren = () =>
    queryClient.invalidateQueries({ queryKey: CHILDREN_QUERY_KEY });

  const create = useMutation({ mutationFn: createChild, onSuccess: refreshChildren });
  const update = useMutation({
    mutationFn: ({ id, values }: { id: number; values: UpdateChildRequest }) =>
      updateChild(id, values),
    onSuccess: refreshChildren,
  });
  const remove = useMutation({ mutationFn: deleteChild, onSuccess: refreshChildren });

  return { create, update, remove };
}
