"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Install.module.css";

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>;
}

export default function Install() {
  const dialog = useRef<HTMLDialogElement>(null);
  const prompt = useRef<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    function remember(event: Event) {
      event.preventDefault();
      prompt.current = event as InstallPrompt;
    }
    function complete() {
      prompt.current = null;
      dialog.current?.close();
      setInstalled(true);
    }
    window.addEventListener("beforeinstallprompt", remember);
    window.addEventListener("appinstalled", complete);
    return () => {
      window.removeEventListener("beforeinstallprompt", remember);
      window.removeEventListener("appinstalled", complete);
    };
  }, []);

  async function install() {
    const event = prompt.current;
    if (event) {
      prompt.current = null;
      try {
        await event.prompt();
        return;
      } catch {
        // Some browsers revoke an earlier prompt when the tab loses focus.
      }
    }
    dialog.current?.showModal();
  }

  if (installed) return null;
  return (
    <>
      <button type="button" onClick={install} className={styles.install}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
        </svg>
        Install app
      </button>
      <dialog ref={dialog} aria-labelledby="install-title" className={styles.dialog}>
        <h2 id="install-title">Install Light Patterns</h2>
        <p>Open the catalog from your home screen or desktop.</p>
        <h3>iPhone or iPad</h3>
        <p>In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown, then tap Add.</p>
        <h3>Android or desktop</h3>
        <p>Look for the install icon in the address bar, or choose Install app or Add to Home screen in the browser menu.</p>
        <p>You can also keep using this site in your browser. Wait for offline sync to finish before disconnecting.</p>
        <form method="dialog"><button type="submit">Close</button></form>
      </dialog>
    </>
  );
}
