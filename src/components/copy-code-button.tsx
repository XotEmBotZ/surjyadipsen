"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Code copied" : "Copy code to clipboard"}
      className="border-primary/40 hover:bg-primary hover:text-canvas font-technical-sm inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-bold uppercase transition-none"
    >
      {copied ? (
        <>
          <Check className="size-3" />
          <span>COPIED</span>
        </>
      ) : (
        <>
          <Copy className="size-3" />
          <span>COPY</span>
        </>
      )}
    </button>
  );
}
