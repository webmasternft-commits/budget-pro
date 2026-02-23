import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const SHORTCUT_HELP = [
  { keys: '?', description: 'Show keyboard shortcuts' },
  { keys: 'Esc', description: 'Close modal / menu' },
  { keys: 'g d', description: 'Go to Dashboard' },
  { keys: 'g s', description: 'Go to Statistics' },
  { keys: 'g h', description: 'Go to Home' },
  { keys: 'g b', description: 'Go to Blog' },
];

export { SHORTCUT_HELP };

export default function useKeyboardShortcuts() {
  const navigate = useNavigate();

  useEffect(() => {
    let pending = null;
    let pendingTimer = null;

    const isInputFocused = () => {
      const tag = document.activeElement?.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable;
    };

    const handler = (e) => {
      if (isInputFocused()) return;

      if (e.key === 'Escape') {
        const modal = document.querySelector('.onboarding-overlay, .exit-intent-overlay, .export-menu, .cookie-consent');
        if (modal) {
          const closeBtn = modal.querySelector('button[class*="close"], button[class*="dismiss"]');
          if (closeBtn) closeBtn.click();
        }
        return;
      }

      if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const existing = document.getElementById('keyboard-shortcuts-modal');
        if (existing) { existing.remove(); return; }

        const overlay = document.createElement('div');
        overlay.id = 'keyboard-shortcuts-modal';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:10000;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)';
        overlay.onclick = (ev) => { if (ev.target === overlay) overlay.remove(); };

        const card = document.createElement('div');
        card.style.cssText = 'background:var(--card-bg,#fff);border-radius:16px;padding:32px;max-width:420px;width:90%;box-shadow:0 20px 60px rgba(0,0,0,0.3);color:var(--text-primary,#1a1a2e)';

        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px">
            <h3 style="margin:0;font-size:18px">Keyboard Shortcuts</h3>
            <button id="close-shortcuts" style="background:none;border:none;font-size:20px;cursor:pointer;color:inherit;padding:4px 8px">✕</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:10px">
            ${SHORTCUT_HELP.map(s => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid rgba(128,128,128,0.15)">
                <span style="opacity:0.8;font-size:14px">${s.description}</span>
                <kbd style="background:rgba(128,128,128,0.12);padding:3px 8px;border-radius:6px;font-size:13px;font-family:monospace;min-width:30px;text-align:center">${s.keys}</kbd>
              </div>
            `).join('')}
          </div>
        `;
        overlay.appendChild(card);
        document.body.appendChild(overlay);
        document.getElementById('close-shortcuts').onclick = () => overlay.remove();
        return;
      }

      // Two-key sequences: g + letter
      if (e.key === 'g' && !e.ctrlKey && !e.metaKey) {
        pending = 'g';
        clearTimeout(pendingTimer);
        pendingTimer = setTimeout(() => { pending = null; }, 800);
        return;
      }

      if (pending === 'g') {
        pending = null;
        clearTimeout(pendingTimer);
        switch (e.key) {
          case 'd': navigate('/dashboard'); break;
          case 's': navigate('/statistics'); break;
          case 'h': navigate('/'); break;
          case 'b': navigate('/blog'); break;
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => {
      window.removeEventListener('keydown', handler);
      clearTimeout(pendingTimer);
    };
  }, [navigate]);
}
