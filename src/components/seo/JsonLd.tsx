import { safeJsonLdStringify } from '../../lib/seo';

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const entries = Array.isArray(data) ? data : [data];
  return (
    <>
      {entries.map((entry, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(entry) }}
        />
      ))}
    </>
  );
}
