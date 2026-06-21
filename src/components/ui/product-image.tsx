"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { isAllowedImageHost } from "@/lib/image-hosts";

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  sizes?: string;
  width?: number;
  height?: number;
}

export function ProductImage({
  src,
  alt,
  className,
  fill,
  sizes,
  width,
  height,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const canOptimize = isAllowedImageHost(src) && !failed;

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-zinc-900 text-zinc-500",
          fill && "absolute inset-0",
          className
        )}
      >
        <ImageOff className="h-8 w-8" aria-hidden />
        <span className="sr-only">{alt}</span>
      </div>
    );
  }

  if (canOptimize && fill) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  if (canOptimize && width && height) {
    return (
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={className}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={cn(fill && "absolute inset-0 h-full w-full object-cover", className)}
      onError={() => setFailed(true)}
    />
  );
}
