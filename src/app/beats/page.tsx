import type { Metadata } from "next";
import { PackGrid } from "@/components/PackGrid";

export const metadata: Metadata = { title: "Beats · Ain" };

export default function BeatsPage() {
  return <PackGrid kind="beat" title="Beats" />;
}
