import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { scrollToSection } from "../../../core/utils/scroll.util";

type SectionLinkProps = Omit<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  "href"
> & {
  /** Id of the landing section to scroll to. */
  section: string;
};

/**
 * Link to a landing section. `onClick` runs first and the scroll happens on the next frame,
 * so callers (e.g. the mobile menu) can close and unlock scrolling before it starts.
 */
export function SectionLink({ section, onClick, ...props }: SectionLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    onClick?.(event);
    requestAnimationFrame(() => scrollToSection(section));
  };

  return <a href="#/" {...props} onClick={handleClick} />;
}
