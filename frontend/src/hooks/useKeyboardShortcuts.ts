'use client';

import { useEffect, useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';

export interface ShortcutDefinition {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  alt?: boolean;
  action: string | (() => void);
  description: string;
  category: 'navigation' | 'actions' | 'ui';
}

export const DEFAULT_SHORTCUTS: ShortcutDefinition[] = [
  // Navigation
  {
    key: 'd',
    ctrl: true,
    shift: true,
    action: '/dashboard',
    description: 'Open Dashboard',
    category: 'navigation',
  },
  {
    key: 'p',
    ctrl: true,
    shift: true,
    action: '/playground',
    description: 'Open Playground',
    category: 'navigation',
  },
  {
    key: 'a',
    ctrl: true,
    shift: true,
    action: '/api-keys',
    description: 'Open API Keys',
    category: 'navigation',
  },
  {
    key: 'b',
    ctrl: true,
    shift: true,
    action: '/billing',
    description: 'Open Billing',
    category: 'navigation',
  },

  // Actions
  {
    key: 's',
    ctrl: true,
    action: 'save',
    description: 'Save',
    category: 'actions',
  },
  {
    key: 'k',
    ctrl: true,
    action: 'search',
    description: 'Open Quick Search',
    category: 'actions',
  },

  // UI
  {
    key: 'Escape',
    action: 'close',
    description: 'Close Modal/Dialog',
    category: 'ui',
  },
  {
    key: '?',
    action: 'help',
    description: 'Show Keyboard Shortcuts',
    category: 'ui',
  },
];

interface UseKeyboardShortcutsOptions {
  shortcuts?: ShortcutDefinition[];
  enabled?: boolean;
  onAction?: (action: string) => void;
}

export function useKeyboardShortcuts(options: UseKeyboardShortcutsOptions = {}) {
  const { shortcuts = DEFAULT_SHORTCUTS, enabled = true, onAction } = options;

  const router = useRouter();
  const [helpOpen, setHelpOpen] = useState(false);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Don't trigger in input fields (except for Escape)
      const target = event.target as HTMLElement;
      const isInputField =
        target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;

      if (isInputField && event.key !== 'Escape') {
        return;
      }

      // Find matching shortcut
      const matchingShortcut = shortcuts.find((shortcut) => {
        const keyMatch =
          shortcut.key.toLowerCase() === event.key.toLowerCase() || shortcut.key === event.key;

        const ctrlMatch = shortcut.ctrl
          ? event.ctrlKey || event.metaKey
          : !event.ctrlKey && !event.metaKey;

        const shiftMatch = shortcut.shift ? event.shiftKey : !event.shiftKey;

        const altMatch = shortcut.alt ? event.altKey : !event.altKey;

        return keyMatch && ctrlMatch && shiftMatch && altMatch;
      });

      if (matchingShortcut) {
        event.preventDefault();
        event.stopPropagation();

        const { action } = matchingShortcut;

        if (typeof action === 'function') {
          action();
        } else if (action.startsWith('/')) {
          router.push(action);
        } else if (action === 'help') {
          setHelpOpen((prev) => !prev);
        } else {
          // Dispatch custom event for other actions
          document.dispatchEvent(new CustomEvent('keyboard-shortcut', { detail: action }));
          onAction?.(action);
        }
      }
    },
    [enabled, shortcuts, router, onAction]
  );

  useEffect(() => {
    if (enabled) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [enabled, handleKeyDown]);

  return {
    helpOpen,
    setHelpOpen,
    shortcuts,
  };
}

/**
 * Hook to listen for specific shortcut actions
 */
export function useShortcutAction(
  action: string,
  callback: () => void,
  deps: React.DependencyList = []
) {
  useEffect(() => {
    const handler = (event: CustomEvent<string>) => {
      if (event.detail === action) {
        callback();
      }
    };

    document.addEventListener('keyboard-shortcut', handler as EventListener);
    return () => {
      document.removeEventListener('keyboard-shortcut', handler as EventListener);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action, ...deps]);
}

/**
 * Format shortcut for display
 */
export function formatShortcut(shortcut: ShortcutDefinition): string {
  const parts: string[] = [];

  if (shortcut.ctrl) {
    parts.push(typeof navigator !== 'undefined' && navigator.platform.includes('Mac') ? '⌘' : 'Ctrl');
  }
  if (shortcut.shift) {
    parts.push('Shift');
  }
  if (shortcut.alt) {
    parts.push(typeof navigator !== 'undefined' && navigator.platform.includes('Mac') ? '⌥' : 'Alt');
  }

  // Format key nicely
  let key = shortcut.key;
  if (key === 'Escape') key = 'Esc';
  if (key === ' ') key = 'Space';
  if (key.length === 1) key = key.toUpperCase();

  parts.push(key);

  return parts.join(' + ');
}

export default useKeyboardShortcuts;
