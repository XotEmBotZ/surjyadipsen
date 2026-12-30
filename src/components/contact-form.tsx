"use client";

import { useActionState, useEffect, useId, useRef } from "react";
import {
  sendContactMessage,
  type ContactFormState,
} from "@/app/actions/contact";

const initialState: ContactFormState = { status: "idle", message: "" };

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(
    sendContactMessage,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);
  const fieldId = useId();
  const showSuccess = !isPending && state.status === "success";
  const showError = !isPending && state.status === "error";

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className="flex flex-col gap-4"
      id="contactForm"
      onReset={(event) => {
        // React also requests a reset when an action returns an error state.
        if (!showSuccess) event.preventDefault();
      }}
    >
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`${fieldId}-website`}>Website</label>
        <input
          id={`${fieldId}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label
          htmlFor={`${fieldId}-name`}
          className="font-technical-sm text-[10px] font-bold uppercase"
        >
          OPERATOR_IDENTITY
        </label>
        <input
          id={`${fieldId}-name`}
          name="name"
          required
          maxLength={120}
          className="border-primary bg-canvas font-mono-data border-2 p-3 text-sm transition-all focus:border-l-8 focus:ring-0 focus:outline-none"
          placeholder="FULL NAME"
          type="text"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label
          htmlFor={`${fieldId}-email`}
          className="font-technical-sm text-[10px] font-bold uppercase"
        >
          CONTACT_LINK
        </label>
        <input
          id={`${fieldId}-email`}
          name="email"
          required
          maxLength={254}
          className="border-primary bg-canvas font-mono-data border-2 p-3 text-sm transition-all focus:border-l-8 focus:ring-0 focus:outline-none"
          placeholder="EMAIL ADDRESS"
          type="email"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label
          htmlFor={`${fieldId}-message`}
          className="font-technical-sm text-[10px] font-bold uppercase"
        >
          TRANSMISSION_DATA
        </label>
        <textarea
          id={`${fieldId}-message`}
          name="message"
          required
          maxLength={2000}
          className="border-primary bg-canvas font-mono-data border-2 p-3 text-sm transition-all focus:border-l-8 focus:ring-0 focus:outline-none"
          placeholder="MESSAGE CONTENT"
          rows={4}
        />
      </div>
      <button
        className="bg-primary text-canvas border-primary font-inter hover:bg-canvas hover:text-primary mt-2 border-2 py-4 font-extrabold tracking-widest uppercase transition-none disabled:cursor-wait disabled:opacity-60"
        disabled={isPending}
        type="submit"
      >
        {isPending ? "TRANSMITTING..." : "SEND TRANSMISSION"}
      </button>
      <p
        role="status"
        className={
          showSuccess
            ? "border-primary bg-surface-card font-mono-data border-2 p-3 text-sm"
            : "sr-only"
        }
      >
        {showSuccess ? state.message : ""}
      </p>
      <p
        role="alert"
        className={
          showError
            ? "border-error text-error bg-canvas font-mono-data border-2 p-3 text-sm"
            : "sr-only"
        }
      >
        {showError ? state.message : ""}
      </p>
    </form>
  );
}
