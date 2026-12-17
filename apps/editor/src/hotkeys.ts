import { useEffect, useRef } from 'react';

export interface Hotkey {
  /** e.g. "[", "mod+s", "mod+shift+z", "?", "escape" */
  keys: string[];
  label: string;
  group: string;
  /** Run even while typing in an input. Defaults to true for mod/alt combos and Escape. */
  inInputs?: boolean;
  /** Listed in the help menu only; handled by another entry. */
  helpOnly?: boolean;
  run: () => void;
}

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

function isTyping(target: EventTarget | null): boolean {
  // Duck-typed so it also works for elements inside the preview iframe (another realm).
  const el = target as HTMLElement | null;
  if (!el || typeof el.tagName !== 'string') return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const t = (el as HTMLInputElement).type;
    return !['checkbox', 'radio', 'button', 'color', 'range', 'submit'].includes(t);
  }
  return false;
}

function matches(e: KeyboardEvent, combo: string): boolean {
  const parts = combo.toLowerCase().split('+');
  const key = parts.pop()!;
  const mod = parts.includes('mod');
  const shift = parts.includes('shift');
  const alt = parts.includes('alt');
  const modPressed = isMac ? e.metaKey : e.ctrlKey;
  if (mod !== modPressed) return false;
  if (alt !== e.altKey) return false;
  const k = e.key.toLowerCase();
  // For printable symbols like "?" shift is implied by the key itself.
  const symbol = key.length === 1 && !/[a-z0-9]/.test(key);
  if (!symbol && shift !== e.shiftKey) return false;
  if (k === key) return true;
  // Alt changes e.key on macOS; fall back to physical code.
  if (alt && e.code) {
    const codeMap: Record<string, string> = { '[': 'BracketLeft', ']': 'BracketRight', '\\': 'Backslash' };
    if (codeMap[key] === e.code) return true;
    if (/^[a-z]$/.test(key) && e.code === 'Key' + key.toUpperCase()) return true;
  }
  return false;
}

let activeHandler: ((e: KeyboardEvent) => void) | null = null;

/** Lets other documents (the preview iframe) route their key presses to the editor hotkeys. */
export function handleHotkey(e: KeyboardEvent) {
  activeHandler?.(e);
}

export function useHotkeys(hotkeys: Hotkey[]) {
  const ref = useRef(hotkeys);
  ref.current = hotkeys;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.isComposing || e.defaultPrevented) return;
      const typing = isTyping(e.target);
      for (const h of ref.current) {
        if (h.helpOnly) continue;
        for (const combo of h.keys) {
          if (!matches(e, combo)) continue;
          const modCombo = /mod\+|alt\+|escape/.test(combo.toLowerCase());
          const allowed = h.inInputs ?? modCombo;
          if (typing && !allowed) continue;
          e.preventDefault();
          h.run();
          return;
        }
      }
    };
    activeHandler = onKey;
    window.addEventListener('keydown', onKey);
    return () => {
      if (activeHandler === onKey) activeHandler = null;
      window.removeEventListener('keydown', onKey);
    };
  }, []);
}

export function prettyKey(combo: string): string[] {
  return combo.split('+').map((p) => {
    switch (p.toLowerCase()) {
      case 'mod':
        return isMac ? '⌘' : 'Ctrl';
      case 'shift':
        return isMac ? '⇧' : 'Shift';
      case 'alt':
        return isMac ? '⌥' : 'Alt';
      case 'escape':
        return 'Esc';
      default:
        return p.length === 1 ? p.toUpperCase() : p;
    }
  });
}
