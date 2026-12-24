import { useEffect, useRef, type ComponentProps, type ReactNode } from 'react';
import Desktop from '@theme-original/NavbarItem/DropdownNavbarItem/Desktop';

/**
 * The theme's header dropdown, closed by Escape too. The theme closes it on a press outside, so Escape is handed to it
 * as one, and the reader lands back on the button. The wrapper has no box of its own (`display: contents`).
 */
export default function DropdownWithEscape(props: ComponentProps<typeof Desktop>): ReactNode {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current;
    const onKey = (event: KeyboardEvent): void => {
      const button = el?.querySelector<HTMLElement>('.dropdown--show > [aria-haspopup]');
      if (event.key !== 'Escape' || !button) return;
      button.focus();
      document.body.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    };
    el?.addEventListener('keydown', onKey);
    return () => el?.removeEventListener('keydown', onKey);
  }, []);
  return <span ref={root} style={{ display: 'contents' }}><Desktop {...props} /></span>;
}
