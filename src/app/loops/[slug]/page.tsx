import type { Metadata } from "next";
import { ALL, findPack, getPacks } from "@/content/beats";
import { PackRoute } from "@/components/PackRoute";

export function generateStaticParams() {
  const params = getPacks("loop").map((p) => ({ slug: p.slug }));
  if (params.length > 0) params.unshift({ slug: ALL });
  // Cache Components needs at least one entry; with no packs yet this one renders the 404.
  return params.length > 0 ? params : [{ slug: "none" }];
}

export async function generateMetadata(props: PageProps<"/loops/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  return { title: findPack("loop", slug)?.title ?? "Loops · Ain" };
}

export default function LoopPackPage(props: PageProps<"/loops/[slug]">) {
  return <PackRoute kind="loop" params={props.params} />;
}
