// The strip behind the clock on an installed iPhone.
//
// Since iOS 26 the system paints that strip with the color of the fixed element
// it finds at the top edge of the page, and it looks again only when a fixed
// element appears or goes away. The app had none, so opening the side menu gave
// it the menu's shadow (#sb-overlay), and it kept that gray after the menu
// closed. Read in WebKit's source: LocalFrameView::fixedContainerEdges,
// Page::updateFixedContainerEdges and WebPage::didAddOrRemoveViewportConstrainedObjects.
//
// #franja is the element for iOS to find. Its color is set in css/layout.css for
// each state (home, any other screen, menu open). Call this after changing the
// state: swapping the node is what makes iOS look again. theme-color, which
// iOS 26 ignores, does the same job on Android and older iPhones.
export function pintarFranja() {
  const old = document.getElementById('franja');
  if (!old) return;
  const strip = old.cloneNode(false);
  old.replaceWith(strip);
  const { backgroundColor } = getComputedStyle(strip);
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.content = backgroundColor;
}
