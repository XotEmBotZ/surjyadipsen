import * as React from "react";
import Markdoc, { type RenderableTreeNode } from "@markdoc/markdoc";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { reactComponents } from "./custom-components";
import { CopyCodeButton } from "./copy-code-button";
import { getImageDimensions } from "@/lib/image-size";
import {
  createHighlighter,
  type BundledLanguage,
  type Highlighter,
} from "shiki";

const SHIKI_THEMES = { light: "min-light", dark: "min-dark" } as const;
let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: Object.values(SHIKI_THEMES),
      langs: ["text"],
    });
  }
  return highlighterPromise;
}

async function highlightCode(
  content: string,
  language?: string
): Promise<string> {
  const highlighter = await getHighlighter();
  const lang = (language?.trim().toLowerCase() || "text") as BundledLanguage;

  if (!highlighter.getLoadedLanguages().includes(lang)) {
    try {
      await highlighter.loadLanguage(lang);
    } catch {
      return highlighter.codeToHtml(content, {
        lang: "text",
        themes: SHIKI_THEMES,
      });
    }
  }

  return highlighter.codeToHtml(content, {
    lang,
    themes: SHIKI_THEMES,
  });
}
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

interface ComponentProps {
  children?: React.ReactNode;
  className?: string;
}

const components = {
  ...reactComponents,
  Article: ({ children }: ComponentProps) => (
    <article className="markdoc-article">{children}</article>
  ),
  Paragraph: ({ children, className }: ComponentProps) => (
    <p
      className={cn(
        "font-body-md text-body-md mb-6 text-justify leading-relaxed",
        className
      )}
    >
      {children}
    </p>
  ),
  Heading: ({
    level,
    children,
    className,
  }: ComponentProps & { level: number }) => {
    switch (level) {
      case 1:
        return (
          <h1
            className={cn(
              "font-headline-xl text-headline-xl border-primary mb-8 border-l-4 pl-4 uppercase",
              className
            )}
          >
            {children}
          </h1>
        );
      case 2:
        return (
          <h2
            className={cn(
              "font-headline-lg text-headline-lg border-primary mt-12 mb-6 border-l-4 pl-4 uppercase",
              className
            )}
          >
            {children}
          </h2>
        );
      case 3:
      default:
        return (
          <h3
            className={cn(
              "font-headline-md text-technical-sm mt-8 mb-4 font-bold uppercase",
              className
            )}
          >
            {children}
          </h3>
        );
    }
  },
  List: ({
    children,
    className,
    ordered,
  }: ComponentProps & { ordered: boolean }) =>
    ordered ? (
      <ol className={cn("mb-6 list-decimal space-y-2 pl-6", className)}>
        {children}
      </ol>
    ) : (
      <ul className={cn("mb-6 list-none space-y-2", className)}>{children}</ul>
    ),
  Item: ({ children, className }: ComponentProps) => (
    <li
      className={cn(
        "font-body-md text-body-md flex items-start gap-3",
        className
      )}
    >
      <span className="text-secondary font-mono-data mt-1.5 text-xs">—</span>
      <span>{children}</span>
    </li>
  ),
  Blockquote: ({ children, className }: ComponentProps) => (
    <blockquote
      className={cn(
        "border-primary bg-surface-card font-headline-lg mb-8 border-l-4 py-4 pl-6 text-lg leading-tight italic",
        className
      )}
    >
      {children}
    </blockquote>
  ),
  Hr: ({ className }: ComponentProps) => (
    <hr className={cn("border-primary my-12 border-t-2", className)} />
  ),
  Code: ({ content, className }: { content: string; className?: string }) => (
    <code
      className={cn(
        "bg-surface-muted/50 font-mono-data rounded-sm px-1.5 py-0.5 text-[0.85em] font-medium",
        className
      )}
    >
      {content}
    </code>
  ),
  Strong: ({ children, className }: ComponentProps) => (
    <strong className={cn("font-bold", className)}>{children}</strong>
  ),
  Em: ({ children, className }: ComponentProps) => (
    <em className={cn("italic", className)}>{children}</em>
  ),
  Link: ({ children, href, className }: ComponentProps & { href: string }) => (
    <Link
      href={href}
      className={cn(
        "text-primary font-bold underline decoration-2 underline-offset-4 hover:opacity-70",
        className
      )}
    >
      {children}
    </Link>
  ),
  Image: async ({
    src,
    alt,
    title,
    className,
  }: {
    src: string;
    alt: string;
    title?: string;
    className?: string;
  }) => {
    const dims = await getImageDimensions(src);
    return (
      <figure className={cn("my-8", className)}>
        <div className="border-primary bg-surface-muted overflow-hidden border-2 p-2">
          <Image
            src={src}
            alt={alt}
            width={dims.width}
            height={dims.height}
            sizes="(max-width: 768px) 100vw, 75vw"
            className="h-auto w-full"
          />
        </div>
        {(alt || title) && (
          <figcaption className="font-technical-sm mt-3 text-center text-[10px] tracking-tighter uppercase opacity-60">
            PLATE: {title || alt}
          </figcaption>
        )}
      </figure>
    );
  },
  Fence: async ({
    content,
    language,
    className,
  }: {
    content: string;
    language?: string;
    className?: string;
  }) => {
    let html: string | null = null;
    try {
      html = await highlightCode(content, language);
    } catch {
      // Render plain text through React if highlighting fails.
    }

    // Strip background-color inline styles to ensure transparency
    html = html?.replace(/background-color:\s*[^;]+;?/gi, "") ?? null;

    return (
      <div
        className={cn(
          "group border-primary bg-surface-muted/5 relative my-4 overflow-hidden border-2",
          className
        )}
      >
        <div className="border-primary bg-surface-muted/20 flex items-center justify-between border-b-2 p-1">
          <span className="font-technical-sm text-[10px] font-bold tracking-widest uppercase opacity-60">
            SOURCE_CODE{language ? ` // ${language.toUpperCase()}` : ""}
          </span>
          <CopyCodeButton code={content} />
        </div>
        <div
          className="font-mono-data overflow-x-auto p-2 text-xs leading-relaxed [&>pre]:bg-transparent [&>pre]:p-0"
          dangerouslySetInnerHTML={html === null ? undefined : { __html: html }}
        >
          {html === null ? (
            <pre>
              <code>{content}</code>
            </pre>
          ) : null}
        </div>
      </div>
    );
  },
  Table: ({ children, className }: ComponentProps) => (
    <div className="my-8">
      <Table className={className}>{children}</Table>
    </div>
  ),
  TableHeader: ({ children, className }: ComponentProps) => (
    <TableHeader className={className}>{children}</TableHeader>
  ),
  TableBody: ({ children, className }: ComponentProps) => (
    <TableBody className={className}>{children}</TableBody>
  ),
  TableRow: ({ children, className }: ComponentProps) => (
    <TableRow className={className}>{children}</TableRow>
  ),
  TableHead: ({ children, className }: ComponentProps) => (
    <TableHead className={className}>{children}</TableHead>
  ),
  TableCell: ({ children, className }: ComponentProps) => (
    <TableCell className={className}>{children}</TableCell>
  ),
};

export function MarkdocRenderer({ content }: { content: RenderableTreeNode }) {
  return (
    <div className="markdoc-content">
      {Markdoc.renderers.react(content, React, { components })}
    </div>
  );
}
