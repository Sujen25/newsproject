"use client";

import { useOptimistic, useTransition } from "react";
import { SignInButton } from "@clerk/nextjs";
import { HeartIcon } from "lucide-react";
import { toggleLikeAction } from "@/app/articles/actions";
import { Button } from "@/components/ui/button";

type LikeButtonProps = {
  articleId: number;
  liked: boolean;
  count: number;
  isSignedIn: boolean;
};

export function LikeButton({ articleId, liked, count, isSignedIn }: LikeButtonProps) {
  const [optimistic, toggleOptimistic] = useOptimistic(
    { liked, count },
    (current) => ({
      liked: !current.liked,
      count: current.count + (current.liked ? -1 : 1),
    }),
  );
  const [, startTransition] = useTransition();

  const label = `${optimistic.count} ${optimistic.count === 1 ? "like" : "likes"}`;

  if (!isSignedIn) {
    return (
      <SignInButton mode="modal">
        <Button variant="outline">
          <HeartIcon data-icon="inline-start" />
          {label}
        </Button>
      </SignInButton>
    );
  }

  function handleClick() {
    startTransition(async () => {
      toggleOptimistic(undefined);
      await toggleLikeAction({ articleId });
    });
  }

  return (
    <Button
      variant={optimistic.liked ? "default" : "outline"}
      aria-pressed={optimistic.liked}
      onClick={handleClick}
    >
      <HeartIcon data-icon="inline-start" fill={optimistic.liked ? "currentColor" : "none"} />
      {label}
    </Button>
  );
}
