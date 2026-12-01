/**
 * HARNESS: everything the Headless UI page's code imports but never
 * publishes — the demo app's shadcn `Avatar`/`AvatarFallback`, the `cn`
 * helper, `AttachmentChip`, `createMessageId` and the `MultimodalPart` /
 * `ToolResult` types. Each is the smallest stand-in that lets the page's own
 * code compile and run unchanged.
 */
import type { InputContent, ToolMessage } from "@ag-ui/core";
import type { Attachment as CpkAttachment } from "@copilotkit/react-core/v2";
import { clsx, type ClassValue } from "clsx";
import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function Avatar({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn("relative flex overflow-hidden rounded-full", className)}>
      {children}
    </span>
  );
}

export function AvatarFallback({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span className={cn("flex h-full w-full items-center justify-center rounded-full", className)}>
      {children}
    </span>
  );
}

export type MultimodalPart = InputContent;
export type Attachment = CpkAttachment;
export type ToolResult = ToolMessage;

export function AttachmentChip({ attachment }: { attachment: Attachment }) {
  return (
    <span className="rounded-full border px-2 py-0.5 text-xs">
      {attachment.type}: {attachment.filename ?? "file"}
    </span>
  );
}

export const createMessageId = () => crypto.randomUUID();
