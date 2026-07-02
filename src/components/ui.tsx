import { type ComponentProps } from "react";

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

const buttonVariants = {
  primary:
    "bg-pine text-white hover:bg-pine-dark focus-visible:outline-pine",
  secondary:
    "bg-surface text-ink border border-line hover:border-pine hover:text-pine focus-visible:outline-pine",
  danger:
    "bg-surface text-danger border border-line hover:border-danger focus-visible:outline-danger",
  ghost:
    "text-ink-soft hover:text-pine hover:bg-pine-soft focus-visible:outline-pine",
} as const;

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & {
  variant?: keyof typeof buttonVariants;
  size?: "sm" | "md";
}) {
  return (
    <button
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-8 px-3 text-xs" : "h-10 px-4 text-sm",
        buttonVariants[variant],
        className
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cx(
        "h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink",
        "placeholder:text-ink-soft/60",
        "focus:border-pine focus:outline-2 focus:outline-offset-1 focus:outline-pine/30",
        className
      )}
      {...props}
    />
  );
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return (
    <select
      className={cx(
        "h-10 w-full rounded-md border border-line bg-surface px-3 text-sm text-ink",
        "focus:border-pine focus:outline-2 focus:outline-offset-1 focus:outline-pine/30",
        className
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cx("mb-1.5 block text-xs font-medium text-ink-soft", className)}
      {...props}
    />
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cx(
        "rounded-lg border border-line bg-surface shadow-[0_1px_2px_rgba(23,36,31,0.04)]",
        className
      )}
      {...props}
    />
  );
}

const badgeTones = {
  pine: "bg-pine-soft text-pine-dark",
  brass: "bg-brass-soft text-brass",
  neutral: "bg-paper text-ink-soft",
  danger: "bg-danger-soft text-danger",
} as const;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        badgeTones[tone],
        className
      )}
      {...props}
    />
  );
}

export function viaTone(via: string) {
  return via === "cash" ? "brass" : via === "transfer" ? "pine" : "neutral";
}
