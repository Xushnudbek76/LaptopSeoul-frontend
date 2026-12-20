import { useState } from "react";

interface AvatarImageProps {
  src?: string;
  name?: string;
  alt?: string;
  initialClassName?: string;
}

/** A member photo that falls back to the first letter of their name when missing or broken. */
export default function AvatarImage({ src, name, alt = "", initialClassName }: AvatarImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const initial = name?.trim().charAt(0).toUpperCase() || "?";

  if (!src || failedSrc === src) {
    return (
      <span className={initialClassName} aria-hidden="true">
        {initial}
      </span>
    );
  }
  return <img src={src} alt={alt} onError={() => setFailedSrc(src)} />;
}
