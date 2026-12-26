import type { MobileSurfaceHostPort } from "@kmind/app-react";

const HIDDEN_CLASS = "kmind-zen-mobile-navbar-hidden";
const bottomBarLeases = new WeakMap<Document, { count: number }>();

export function createObsidianMobileSurfaceHostPort(doc: Document): MobileSurfaceHostPort {
  return {
    keyboardGeometry: "host",
    composerRootAttributes: { "data-ignore-swipe": "true" },
    onBack: () => () => {},
    acquireBottomBarLease() {
      if (!doc.querySelector(".mobile-navbar")) return () => {};

      let lease = bottomBarLeases.get(doc);
      if (!lease) {
        lease = { count: 0 };
        bottomBarLeases.set(doc, lease);
        doc.body.classList.add(HIDDEN_CLASS);
      }
      const current = lease;
      current.count += 1;

      let released = false;
      return () => {
        if (released) return;
        released = true;
        current.count -= 1;
        if (current.count === 0) {
          doc.body.classList.remove(HIDDEN_CLASS);
          bottomBarLeases.delete(doc);
        }
      };
    },
  };
}
