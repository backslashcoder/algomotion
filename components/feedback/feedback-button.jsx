"use client";

import { MessageSquarePlus } from "lucide-react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { FeedbackForm } from "./feedback-form";
import { cn } from "@/lib/utils";

/**
 * Opens the feedback dialog.
 *  variant="header": compact button (icon only on small screens)
 *  variant="footer": plain text link style
 */
export function FeedbackButton({ variant = "header", className }) {
  return (
    <Dialog>
      {variant === "header" ? (
        <DialogTrigger
          aria-label="Send feedback"
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground",
            className,
          )}
        >
          <MessageSquarePlus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Feedback</span>
        </DialogTrigger>
      ) : (
        <DialogTrigger className={cn("text-left hover:text-foreground", className)}>
          Feedback &amp; requests
        </DialogTrigger>
      )}
      <DialogContent>
        <FeedbackForm />
      </DialogContent>
    </Dialog>
  );
}
