import FolioPage, { folioMetadata } from "@/components/folio/FolioPage";

export const metadata = folioMetadata("en");

export default function Page() {
  return <FolioPage locale="en" />;
}
