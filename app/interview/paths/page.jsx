import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PathCount } from "@/components/interview/path-progress";
import { STUDY_PATHS, pathQuestionSlugs } from "@/data/interview/paths";

export const metadata = {
  title: "Study paths",
  description: "Day-by-day interview study plans: a one-week crash course and a path for every topic.",
};

export default function PathsPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <header className="mb-8 max-w-2xl space-y-2">
        <Link href="/interview" className="text-sm text-muted-foreground hover:text-foreground">
          ← Interview prep
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">Study paths</h1>
        <p className="text-muted-foreground">
          Not sure where to start? Pick a plan. Each day is a short, ordered set of questions, and your solved marks
          carry over from the question list.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {STUDY_PATHS.map((path) => {
          const slugs = pathQuestionSlugs(path);
          return (
            <li key={path.id}>
              <Link
                href={`/interview/paths/${path.id}`}
                className="group flex h-full flex-col gap-2 rounded-xl border bg-surface p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-surface-2/60"
              >
                <span className="text-lg font-semibold">{path.title}</span>
                <span className="text-sm text-muted-foreground">{path.blurb}</span>
                <span className="mt-auto flex items-center justify-between pt-2 text-xs">
                  <span className="text-muted-foreground">
                    {path.days.length} days · {slugs.length} questions
                  </span>
                  <PathCount slugs={slugs} />
                </span>
                <span className="flex items-center gap-1 text-sm font-medium text-primary group-hover:underline">
                  Open plan <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
