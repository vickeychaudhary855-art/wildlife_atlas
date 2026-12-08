import { notFound, redirect } from "next/navigation";
import { getSpeciesBySlug } from "@/lib/data/speciesRepository";

interface AnimalProfilePageProps { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: AnimalProfilePageProps) {
  const { slug } = await params;
  const animal = await getSpeciesBySlug(slug);
  if (!animal) return { title: "Animal Not Found — Wildlife Atlas" };
  return { title: `${animal.commonName} — Wildlife Atlas`, description: `Search for the accepted taxonomic record for ${animal.scientificName}.` };
}

export default async function AnimalProfilePage({ params }: AnimalProfilePageProps) {
  const { slug } = await params;
  const animal = await getSpeciesBySlug(slug);
  if (!animal) notFound();
  redirect(`/explore?q=${encodeURIComponent(animal.scientificName)}`);
}
