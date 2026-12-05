import { useState } from "react";
import { Shirt } from "lucide-react";

type ClothingImageProps = {
  src?: string;
  alt: string;
  className?: string;
};

export function ClothingImage({
  src,
  alt,
  className = "",
}: ClothingImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div
      className={[
        "relative flex shrink-0 items-center justify-center",
        "overflow-hidden rounded-control bg-surface-hover",
        className,
      ].join(" ")}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailedSrc(src ?? null)}
        />
      ) : (
        <Shirt
          aria-hidden="true"
          size={32}
          strokeWidth={1.4}
          className="text-muted"
        />
      )}
    </div>
  );
}