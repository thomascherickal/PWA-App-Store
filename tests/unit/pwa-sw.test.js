import { describe, it, expect, vi } from 'vitest';
import { registerWorker, wireInstallButton } from '../../src/pwa.js';

describe('registerWorker', () => {
  it('registers a module worker, or returns null when unsupported or refused', async () => {
    const register = vi.fn(async () => 'reg');
    expect(await registerWorker({ serviceWorker: { register } })).toBe('reg');
    expect(register).toHaveBeenCalledWith('sw.js', { type: 'module', scope: './' });
    expect(await registerWorker({})).toBeNull();
    expect(await registerWorker(undefined)).toBeNull();
    expect(
      await registerWorker({
        serviceWorker: {
          register: async () => {
            throw new Error('no');
          },
        },
      }),
    ).toBeNull();
    globalThis.navigator ??= {};
    expect(await registerWorker()).toBeNull();
  });
});

describe('wireInstallButton', () => {
  it('shows the button on beforeinstallprompt and installs on click', async () => {
    const win = new EventTarget();
    const button = Object.assign(new EventTarget(), { hidden: true });
    wireInstallButton(button, win);
    button.dispatchEvent(new Event('click'));
    const prompt = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt: vi.fn(),
      userChoice: Promise.resolve({ outcome: 'accepted' }),
    });
    win.dispatchEvent(prompt);
    expect(prompt.defaultPrevented).toBe(true);
    expect(button.hidden).toBe(false);
    button.dispatchEvent(new Event('click'));
    await new Promise((r) => setTimeout(r));
    expect(prompt.prompt).toHaveBeenCalled();
    expect(button.hidden).toBe(true);
    button.hidden = false;
    win.dispatchEvent(new Event('appinstalled'));
    expect(button.hidden).toBe(true);
  });
});
