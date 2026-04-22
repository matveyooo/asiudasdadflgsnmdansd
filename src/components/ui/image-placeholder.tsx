import { cn } from "@/lib/utils";

/**
 * A neutral placeholder for any image slot (cover, logo, avatar).
 * Renders a thin-bordered panel with an aspect ratio — no decorative shapes.
 */
export function ImagePlaceholder({
  aspect = "16/9",
  rounded = "rounded-xl",
  label,
  className,
}: {
  aspect?: string;
  rounded?: string;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden border border-bg-line bg-bg-elev/60",
        rounded,
        className,
      )}
      style={{ aspectRatio: aspect }}
      aria-hidden={!label}
    >
      <div className="absolute inset-0 grid-bg opacity-60" />
      {label ? (
        <div className="absolute inset-0 grid place-items-center">
          <span className="chip">{label}</span>
        </div>
      ) : null}
    </div>
  );
}

export function AvatarPlaceholder({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "shrink-0 rounded-full border border-bg-line bg-bg-elev",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}

export function LogoPlaceholder({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "shrink-0 rounded-md border border-bg-line bg-bg-elev",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden
    />
  );
}
