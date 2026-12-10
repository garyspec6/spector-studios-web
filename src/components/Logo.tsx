import Image from "next/image";

type LogoProps = {
  size?: number;
  className?: string;
  priority?: boolean;
  /** Pass an empty string when visible text beside the mark already names the studio. */
  alt?: string;
};

export default function Logo({
  size = 64,
  className = "",
  priority = false,
  alt = "Spector Studios",
}: LogoProps) {
  return (
    <Image
      src="/logo.png"
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={`object-contain ${className}`}
    />
  );
}
