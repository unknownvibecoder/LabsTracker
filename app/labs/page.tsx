import type { Metadata } from "next";
import { LabsView } from "@/components/labs/labs-view";

export const metadata: Metadata = { title: "Kho Lab | redflag" };

export default function LabsPage() {
  return <LabsView />;
}
