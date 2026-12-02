import FolioPage, { folioMetadata } from "@/components/folio/FolioPage";

// Set on the page, not in the root layout: the Viktra pages keep their own previews.
export const metadata = folioMetadata("fr");

export default function Page() {
  return <FolioPage locale="fr" />;
}
