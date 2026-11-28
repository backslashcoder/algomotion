import Link from "next/link";
import { notFound } from "next/navigation";
import { PathCount, PathDays } from "@/components/interview/path-progress";
import { STUDY_PATHS, getStudyPath, pathQuestionSlugs } from "@/data/interview/paths";
import { getQuestion } from "@/data/interview";

export const dynamicParams = false;

export function generateStaticParams() {
  return STUDY_PATHS.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const path = getStudyPath(id);
  if (!path) return { title: "Study path not found" };
  return { title: path.title, description: path.blurb };
}

export default async function StudyPathPage({ params }) {
  const { id } = await params;
  const path = getStudyPath(id);
  if (!path) notFound();
  const slugs = pathQuestionSlugs(path);
  const titles = Object.fromEntries(
    slugs.map((slug) => {
      const q = getQuestion(slug);
      return [slug, { title: q.title, difficulty: q.difficulty }];
    }),
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8 space-y-2">
        <Link href="/interview/paths" className="text-sm text-muted-foreground hover:text-foreground">
          ← All study paths
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">{path.title}</h1>
        <p className="text-muted-foreground">{path.blurb}</p>
        <p className="text-sm">
          {path.days.length} days · {slugs.length} questions · <PathCount slugs={slugs} />
        </p>
      </header>
      <PathDays days={path.days} titles={titles} />
    </div>
  );
}
