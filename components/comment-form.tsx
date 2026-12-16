"use client";

import { useState, useTransition } from "react";
import { addCommentAction } from "@/app/articles/actions";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

const MAX_LENGTH = 1000;

export function CommentForm({ articleId }: { articleId: number }) {
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await addCommentAction({ articleId, body });
      if (result.success) {
        setBody("");
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="comment-body">Add a comment</FieldLabel>
          <Textarea
            id="comment-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={MAX_LENGTH}
            placeholder="Share your thoughts..."
            aria-invalid={error ? true : undefined}
            disabled={isPending}
          />
          {error && <FieldError>{error}</FieldError>}
        </Field>
        <Field orientation="horizontal">
          <Button type="submit" disabled={isPending || body.trim().length === 0}>
            {isPending ? "Posting..." : "Post comment"}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
