"use client";
import { useEffect, useRef } from "react";
import PhoneForm from "./phone-form";
export default function LoginModal() {
  const dialog = useRef(null);
  useEffect(() => {
    function open(event) {
      if (!(event.target instanceof Element)) return;
      const trigger = event.target.closest(
        '[data-contact], a[href="/auth"], a[href="../auth"]',
      );
      if (
        !trigger ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      if (trigger.hasAttribute("data-contact")) {
        event.preventDefault();
        window.location.assign("/chat");
        return;
      }
      event.preventDefault();
      dialog.current.showModal();
    }
    document.addEventListener("click", open);
    return () => document.removeEventListener("click", open);
  }, []);
  return (
    <dialog
      className="login-dialog"
      aria-labelledby="login-title"
      ref={dialog}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current.close();
      }}
    >
      <button
        className="dialog-close"
        aria-label="Close login"
        onClick={() => dialog.current.close()}
      >
        ×
      </button>
      <h2 id="login-title">
        Better repayments.
        <br />
        One conversation away.
      </h2>
      <p className="flow-description">
        Start with your number. We’ll help you explore your refinancing journey.
      </p>
      <PhoneForm />
    </dialog>
  );
}
