import type { Metadata } from "next";
import { PackGrid } from "@/components/PackGrid";

export const metadata: Metadata = { title: "Loops · Ain" };

export default function LoopsPage() {
  return <PackGrid kind="loop" title="Loops" />;
}
