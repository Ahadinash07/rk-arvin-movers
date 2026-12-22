import type { Dict } from "@/lib/content";
export default function Privacy({ c }: { c: Dict }) {
  const p = c.privacy;
  return (
    <article className="container-x max-w-3xl py-8 sm:py-10">
      <h1 className="text-3xl font-extrabold text-navy">{p.h1}</h1>
      <p className="mt-1 text-sm text-gray-500">{p.updated}</p>
      {p.sections.map(([h, t]) => <section key={h} className="mt-6"><h2 className="text-xl font-bold text-navy">{h}</h2><p className="mt-2">{t}</p></section>)}
    </article>
  );
}
