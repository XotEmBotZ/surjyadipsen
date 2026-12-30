"use client";

import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ScrollIndicator() {
  const scrollToNext = () => {
    const nextSection = document.getElementById("ledger");
    if (nextSection) {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      );
      nextSection.scrollIntoView({
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    }
  };

  return (
    <div className="absolute bottom-12 left-1/2 z-20 -translate-x-1/2">
      <Button
        variant="outline"
        size="icon"
        className="bg-background/80 hover:bg-background rounded-full shadow-lg backdrop-blur-sm transition-all motion-safe:animate-bounce"
        onClick={scrollToNext}
        aria-label="Scroll to next section"
      >
        <ChevronDown className="size-6 stroke-3" />
      </Button>
    </div>
  );
}
