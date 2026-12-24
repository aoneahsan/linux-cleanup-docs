import { useEffect, type ReactNode } from 'react';
import { useNavbarMobileSidebar } from '@docusaurus/theme-common/internal';
import MobileSidebar from '@theme-original/Navbar/MobileSidebar';

/** The phone menu: opening it puts the keyboard inside, on its close button; Escape shuts it, back on the button that opened it. */
export default function MobileSidebarWithEscape(): ReactNode {
  const { shown, toggle } = useNavbarMobileSidebar();
  useEffect(() => {
    if (!shown) return undefined;
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      toggle();
      document.querySelector<HTMLElement>('.navbar__toggle')?.focus();
    };
    document.addEventListener('keydown', onKey);
    // The panel is `visibility: hidden` until its opening transition starts, and a hidden button takes no focus.
    const panel = document.querySelector<HTMLElement>('.navbar-sidebar');
    const enter = (): void => panel?.querySelector<HTMLElement>('.navbar-sidebar__close')?.focus();
    const frame = requestAnimationFrame(() => requestAnimationFrame(enter));
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
    };
  }, [shown, toggle]);
  return <MobileSidebar />;
}
