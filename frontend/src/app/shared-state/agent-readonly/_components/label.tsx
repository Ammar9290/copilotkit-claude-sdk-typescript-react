// Copied unchanged from the CopilotKit showcase (showcase/integrations/claude-sdk-typescript/src/app/demos/readonly-state-agent-context/_components/label.tsx)
// — the file behind the doc page's Code tab. Only this line is ours.
import * as React from "react";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className = "", ...props }, ref) => (
  <label
    ref={ref}
    className={`text-sm font-medium text-neutral-700 dark:text-foreground leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${className}`}
    {...props}
  />
));
Label.displayName = "Label";
