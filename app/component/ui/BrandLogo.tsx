import Image from "next/image";

const LOGO_LIGHT_BG = "/images/brand/bromo-logo.svg";
const LOGO_DARK_BG = "/images/brand/bromo-logo-white.svg";

const SIZE_CLASSES = {
  navbar: "h-10 sm:h-11 w-auto",
  footer: "h-12 sm:h-14 w-auto",
  admin: "h-9 sm:h-10 w-auto",
  login: "h-12 sm:h-14 w-auto",
} as const;

interface BrandLogoProps {
  /**
   * "auto"     -> Dark ink in light mode, white ink in dark mode
   * "light-bg" -> Always uses dark ink logo (for light surfaces)
   * "dark-bg"  -> Always uses white ink logo (for dark surfaces)
   */
  variant?: "auto" | "light-bg" | "dark-bg";
  size?: keyof typeof SIZE_CLASSES;
  priority?: boolean;
  className?: string;
}

export default function BrandLogo({
  variant = "auto",
  size = "navbar",
  priority = false,
  className = "",
}: BrandLogoProps) {
  const sizeClass = SIZE_CLASSES[size];
  const baseClass =
    `${sizeClass} object-contain select-none transition-opacity duration-200 ${className}`.trim();

  if (variant === "dark-bg") {
    return (
      <Image
        src={LOGO_DARK_BG}
        alt="Mount Bromo Travel & Tour"
        width={670}
        height={160}
        priority={priority}
        unoptimized
        className={baseClass}
      />
    );
  }

  if (variant === "light-bg") {
    return (
      <Image
        src={LOGO_LIGHT_BG}
        alt="Mount Bromo Travel & Tour"
        width={670}
        height={160}
        priority={priority}
        unoptimized
        className={baseClass}
      />
    );
  }

  return (
    <>
      <Image
        src={LOGO_LIGHT_BG}
        alt="Mount Bromo Travel & Tour"
        width={670}
        height={160}
        priority={priority}
        unoptimized
        className={`${baseClass} dark:hidden`}
      />
      <Image
        src={LOGO_DARK_BG}
        alt="Mount Bromo Travel & Tour"
        width={670}
        height={160}
        priority={priority}
        unoptimized
        className={`${baseClass} hidden dark:block`}
      />
    </>
  );
}
