import { ReactNode } from "react";

type PropertyCardImageProps = {
  imageUrl?: string | null;
  alt: string;
  containerClassName: string;
  fallback: ReactNode;
  fallbackClassName?: string;
  children?: ReactNode;
};

export default function PropertyCardImage({
  imageUrl,
  alt,
  containerClassName,
  fallback,
  fallbackClassName,
  children,
}: PropertyCardImageProps) {
  return (
    <div className={containerClassName}>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={alt}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className={fallbackClassName ?? "flex h-full items-center justify-center"}>{fallback}</div>
      )}
      {children}
    </div>
  );
}
