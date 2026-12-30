"use client";

import { useEffect, useId, useState } from "react";
import { useSiteTheme } from "@/lib/site-theme";

type ChartResult = { code: string } & ({ svg: string } | { error: string });

export function MermaidChart({ code }: { code: string }) {
  const theme = useSiteTheme();
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [result, setResult] = useState<ChartResult | null>(null);

  useEffect(() => {
    if (!code) return;
    let cancelled = false;

    async function renderChart() {
      try {
        const { default: mermaid } = await import("mermaid");
        if (cancelled) return;

        // Mermaid needs resolved color values in its theme configuration.
        const style = getComputedStyle(document.documentElement);
        const getVar = (name: string) => style.getPropertyValue(name).trim();

        mermaid.initialize({
          startOnLoad: false,
          theme: "base",
          themeVariables: {
            darkMode: theme === "dark",
            primaryColor: getVar("--canvas") || "#fff7db",
            primaryTextColor: getVar("--primary") || "#000000",
            primaryBorderColor: getVar("--primary") || "#000000",
            lineColor: getVar("--primary") || "#000000",
            secondaryColor: getVar("--surface-muted") || "#e0e0e0",
            tertiaryColor: getVar("--surface-card") || "#f5f1e2",
            fontFamily: getVar("--font-mono") || "monospace",
            fontSize: "12px",
          },
        });

        const { svg } = await mermaid.render(id, code);
        if (!cancelled) setResult({ code, svg });
      } catch (error) {
        if (!cancelled) {
          setResult({
            code,
            error:
              error instanceof Error
                ? error.message
                : "Unable to render diagram.",
          });
        }
      }
    }

    void renderChart();
    return () => {
      cancelled = true;
    };
  }, [code, id, theme]);

  if (!code) return null;

  const chart = result?.code === code ? result : null;

  return (
    <div
      className="border-primary bg-surface-muted/20 my-8 flex w-full justify-center overflow-x-auto border-y-2 py-6"
      dangerouslySetInnerHTML={
        chart && "svg" in chart ? { __html: chart.svg } : undefined
      }
    >
      {chart && "error" in chart ? (
        <pre className="border-error text-error border-2 p-4 font-mono text-xs">
          {chart.error}
        </pre>
      ) : null}
    </div>
  );
}
