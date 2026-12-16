"use client";

import { useTransition } from "react";
import { Trash2Icon } from "lucide-react";
import { deleteCommentAction } from "@/app/articles/actions";
import { Button } from "@/components/ui/button";

export function DeleteCommentButton({ commentId }: { commentId: number }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Delete comment"
      disabled={isPending}
      onClick={() => startTransition(() => deleteCommentAction({ commentId }).then(() => undefined))}
    >
      <Trash2Icon />
    </Button>
  );
}
