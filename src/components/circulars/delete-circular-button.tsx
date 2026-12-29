"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useFormStatus } from "react-dom";

import { deleteCircularAction } from "@/app/actions/circulars";
import { Button } from "@/components/ui/button";

function DeleteSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="sm" variant="danger" disabled={pending}>
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden />
      ) : (
        <Trash2 className="h-3.5 w-3.5" aria-hidden />
      )}
      Delete
    </Button>
  );
}

export function DeleteCircularButton({ id, title }: { id: string; title: string }) {
  return (
    <form
      action={deleteCircularAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            `Delete "${title}"? It will be removed from student dashboards and circular notifications.`,
          )
        ) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <DeleteSubmitButton />
    </form>
  );
}
