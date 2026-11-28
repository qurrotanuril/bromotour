export interface NavItem {
  label: string;
  href: string;
}

export interface NavChildItem {
  title: string;
  href: string;
  description: string;
  badge?: string;
}

export interface NavSection {
  title?: string;
  items: NavChildItem[];
}

export interface NavDropdownItem {
  label: string;
  href?: string;
  sections?: NavSection[];
}

export const MAIN_NAV_LINKS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'Tour Packages', href: '/packages' },
  { label: 'Destinations', href: '/destinations' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Blog', href: '/blog' },
  { label: 'About Us', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

export const MAIN_NAV_ITEMS: NavDropdownItem[] = MAIN_NAV_LINKS.map((item) => ({
  label: item.label,
  href: item.href,
}));
