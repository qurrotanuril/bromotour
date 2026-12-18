import Image from "next/image";

const LOGO_LIGHT_BG = "/images/brand/bromo-logo.png";
const LOGO_DARK_BG = "/images/brand/bromo-logo-white.png";

const SIZE_CLASSES = {
  navbar: "h-9 sm:h-10 w-auto",
  footer: "h-10 sm:h-11 w-auto",
  admin: "h-8 sm:h-9 w-auto",
  login: "h-11 w-auto",
} as const;

interface BrandLogoProps {
  /**
   * "auto"     -> Light ink in light mode, white ink in dark mode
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
  const baseClass = `${sizeClass} object-contain select-none transition-opacity duration-200 ${className}`.trim();

  if (variant === "dark-bg") {
    return (
      <Image
        src={LOGO_DARK_BG}
        alt="Bromo Travel & Tour"
        width={462}
        height={183}
        priority={priority}
        className={baseClass}
      />
    );
  }

  if (variant === "light-bg") {
    return (
      <Image
        src={LOGO_LIGHT_BG}
        alt="Bromo Travel & Tour"
        width={462}
        height={183}
        priority={priority}
        className={baseClass}
      />
    );
  }

  return (
    <>
      <Image
        src={LOGO_LIGHT_BG}
        alt="Bromo Travel & Tour"
        width={462}
        height={183}
        priority={priority}
        className={`${baseClass} dark:hidden`}
      />
      <Image
        src={LOGO_DARK_BG}
        alt="Bromo Travel & Tour"
        width={462}
        height={183}
        priority={priority}
        className={`${baseClass} hidden dark:block`}
      />
    </>
  );
}
