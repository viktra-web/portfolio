import { PathPage, pageMetadata } from "@/components/folio/pages";
import { FOLIO, PATHS } from "@/lib/folio";

export const metadata = pageMetadata(
  "en",
  { fr: PATHS.path("fr"), en: PATHS.path("en") },
  FOLIO.en.ui.path
);

export default function Page() {
  return <PathPage locale="en" />;
}
