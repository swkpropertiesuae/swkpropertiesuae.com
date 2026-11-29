import { SITE } from "@/lib/swk";

type IconProps = { className?: string };

const InstagramIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4.2" />
    <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

const LinkedInIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.83v1.5h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13v5.43h-4v-4.82c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.9h-4v-11Z" />
  </svg>
);

const FacebookIcon = ({ className }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.56V4.63A20.9 20.9 0 0 0 14.25 4.5c-2.25 0-3.8 1.37-3.8 3.9v2.16H7.9v2.94h2.55V21h3.05Z" />
  </svg>
);

/** Official social profiles, in the order they should appear everywhere. */
export const SOCIAL_PROFILES = [
  { label: "LinkedIn", href: SITE.socials.linkedin, Icon: LinkedInIcon },
  { label: "Instagram", href: SITE.socials.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: SITE.socials.facebook, Icon: FacebookIcon },
].filter((s) => s.href);

/** Verified listing-portal and directory profiles. */
export const PORTAL_PROFILES = [
  { label: "Bayut", href: SITE.socials.bayut },
  { label: "Dubizzle", href: SITE.socials.dubizzle },
  { label: "Property Finder", href: SITE.socials.propertyFinder },
].filter((s) => s.href);

export function SocialIconRow({
  className = "",
  iconClassName = "h-[18px] w-[18px]",
  buttonClassName = "",
}: {
  className?: string;
  iconClassName?: string;
  buttonClassName?: string;
}) {
  return (
    <ul className={`flex items-center gap-2 ${className}`} aria-label="SWK Properties on social media">
      {SOCIAL_PROFILES.map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={`SWK Properties on ${label}`}
            title={label}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${buttonClassName}`}
          >
            <Icon className={iconClassName} />
          </a>
        </li>
      ))}
    </ul>
  );
}
