import { notFound, redirect } from "next/navigation";
import { getSpeciesBySlug } from "@/lib/data/speciesRepository";

interface ResearchPageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: ResearchPageProps) {
  const { slug } = await params;
  const animal = await getSpeciesBySlug(slug);
  if (!animal) return { title: "Species Research — Wildlife Atlas" };
  return { title: `${animal.commonName} research — Wildlife Atlas`, description: `Open the source-linked species record for ${animal.scientificName}.` };
}

export default async function AnimalResearchPage({ params }: ResearchPageProps) {
  const { slug } = await params;
  const animal = await getSpeciesBySlug(slug);
  if (!animal) notFound();
  redirect(`/explore?q=${encodeURIComponent(animal.scientificName)}`);
}
