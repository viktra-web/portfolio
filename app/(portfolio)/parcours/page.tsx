import { PathPage, pageMetadata } from "@/components/folio/pages";
import { FOLIO, PATHS } from "@/lib/folio";

export const metadata = pageMetadata(
  "fr",
  { fr: PATHS.path("fr"), en: PATHS.path("en") },
  FOLIO.fr.ui.path
);

export default function Page() {
  return <PathPage locale="fr" />;
}
