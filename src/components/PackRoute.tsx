import { Suspense } from "react";
import { notFound } from "next/navigation";
import { findPack, type BeatKind } from "@/content/beats";
import { PackView } from "./PackView";

// Reads the month from the URL inside a Suspense boundary, so the rest of the page shell does not
// wait on it (what Next.js asks for with Cache Components). Unknown packs never get here: the proxy
// sends them to a real 404 first.
async function PackFromParams({ kind, params }: { kind: BeatKind; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pack = findPack(kind, slug);
  if (!pack) notFound();
  return <PackView pack={pack} />;
}

export function PackRoute({ kind, params }: { kind: BeatKind; params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={null}>
      <PackFromParams kind={kind} params={params} />
    </Suspense>
  );
}
