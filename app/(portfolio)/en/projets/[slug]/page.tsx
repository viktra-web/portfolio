import { notFound } from "next/navigation";
import { ProjectPage, pageMetadata } from "@/components/folio/pages";
import { FOLIO, PATHS, PROJECT_IDS } from "@/lib/folio";

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECT_IDS.map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }) {
  const project = FOLIO.en.projects.find((item) => item.id === params.slug);
  if (!project) return {};
  return pageMetadata(
    "en",
    { fr: PATHS.project("fr", project.id), en: PATHS.project("en", project.id) },
    project.name,
    project.summary
  );
}

export default function Page({ params }: { params: { slug: string } }) {
  if (!PROJECT_IDS.includes(params.slug)) notFound();
  return <ProjectPage locale="en" id={params.slug} />;
}
