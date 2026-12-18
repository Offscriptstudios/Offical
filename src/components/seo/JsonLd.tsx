import React from "react";

interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders verified Schema.org JSON-LD structured data in server components.
 */
export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
