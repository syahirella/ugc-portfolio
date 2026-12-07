import Image, { type ImageProps } from "next/image";

/**
 * next/image for uploaded images (automatically resized & compressed),
 * with a safe fallback for links pasted from elsewhere.
 */
export default function SmartImage({ src, ...rest }: Omit<ImageProps, "src"> & { src: string }) {
  const optimizable = src.startsWith("/") || src.startsWith("https://assets.tina.io/");
  const isSvg = /\.svg($|\?)/i.test(src);
  return <Image src={src} unoptimized={!optimizable || isSvg} {...rest} />;
}
