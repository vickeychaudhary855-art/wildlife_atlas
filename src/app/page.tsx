import { HeroSearch } from "@/components/home/HeroSearch";
import { CategoryGrid } from "@/components/home/CategoryGrid";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <HeroSearch />
      <CategoryGrid />
    </div>
  );
}
