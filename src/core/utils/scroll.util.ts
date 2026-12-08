// The app uses HashRouter (the URL hash is the route), so landing sections can't use "#id" links.
// Scrolling is done in JS and follows the CSS scroll-behavior (smooth unless reduced motion).
export const scrollToSection = (sectionId: string) => {
  document.getElementById(sectionId)?.scrollIntoView();
};
