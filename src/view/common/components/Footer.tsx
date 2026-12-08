import { NAV_LINKS } from "../../../core/constants/navigation.constants";
import { InstagramIcon, WhatsappIcon, YoutubeIcon } from "./Decorations";
import { Logo } from "./Logo";
import { SectionLink } from "./SectionLink";

const SOCIALS = [
  { label: "Instagram", Icon: InstagramIcon, href: "#" },
  { label: "WhatsApp", Icon: WhatsappIcon, href: "#" },
  { label: "YouTube", Icon: YoutubeIcon, href: "#" },
];

export function Footer() {
  return (
    <footer id="contato" className="bg-ink text-white">
      <div className="container-page flex flex-col items-center gap-8 pt-12 pb-28 sm:pb-24 lg:flex-row lg:justify-between lg:py-16">
        <Logo tone="light" />

        <nav aria-label="Rodapé">
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-12">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <SectionLink
                  section={link.section}
                  className="hover:text-brand-400"
                >
                  {link.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>

        <ul className="flex items-center gap-6">
          {SOCIALS.map(({ label, Icon, href }) => (
            <li key={label}>
              <a
                href={href}
                aria-label={label}
                className="hover:text-brand-400"
              >
                <Icon className="size-8" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
