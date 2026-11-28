import Link from "next/link";
import { QuestionExplorer } from "@/components/interview/question-explorer";
import { QUESTIONS, toListEntry } from "@/data/interview";

export const metadata = {
  title: "Interview prep",
  description:
    "50 classic coding-interview questions on sorting, binary search, two pointers, sliding window and BFS, with hints, solutions and linked visualizations.",
};

export default function InterviewPage() {
  const entries = QUESTIONS.map(toListEntry);
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-8 max-w-2xl space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Interview prep: 50 classic questions</h1>
        <p className="text-muted-foreground">
          A curated reading list of well-known interview problems on the topics AlgoMotion visualizes.
          Each one has progressive hints, an approach, a tested reference solution, common pitfalls and
          follow-ups, plus a link to the visualization that shows the core idea in motion.
        </p>
        <p className="text-sm">
          <Link href="/interview/paths" className="font-medium text-primary hover:underline">
            New here? Follow a study path (one-week plan or by topic) →
          </Link>
        </p>
        <p className="text-xs text-muted-foreground">
          This is a hand-picked set of classics, not a ranking by any company’s question statistics.
        </p>
      </header>
      <QuestionExplorer questions={entries} />
    </div>
  );
}
