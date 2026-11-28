import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ChevronRight, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/interview/code-block";
import { HintReveal } from "@/components/interview/hint-reveal";
import { ReviewButtons } from "@/components/interview/review-buttons";
import { SolvedToggle } from "@/components/interview/solved-toggle";
import { TryIt } from "@/components/interview/try-it";
import {
  QUESTIONS,
  TOPICS,
  getNeighbours,
  getQuestion,
  listQuestionSlugs,
  toClientQuestion,
} from "@/data/interview";
import { getAlgorithm } from "@/algorithms/registry";
import { QUESTION_DIFFICULTY_STYLES } from "@/lib/constants";
import { capitalize } from "@/lib/formatters";
import { cn } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return listQuestionSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const question = getQuestion(slug);
  if (!question) return { title: "Question not found" };
  return { title: `${question.title} (interview)`, description: question.summary };
}

function Section({ title, children, ...props }) {
  return (
    <section className="space-y-3" {...props}>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function BulletList({ items }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 leading-relaxed text-muted-foreground marker:text-primary">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default async function QuestionPage({ params }) {
  const { slug } = await params;
  const full = getQuestion(slug);
  if (!full) notFound();
  const q = toClientQuestion(full);
  const { prev, next } = getNeighbours(slug);
  const position = QUESTIONS.findIndex((x) => x.slug === slug) + 1;
  const links = q.visualize
    .map((v) => ({ ...v, algorithm: getAlgorithm(v.slug) }))
    .filter((v) => v.algorithm);
  const tryItLinks = links.map(({ slug: algorithmSlug, input, algorithm }) => ({ slug: algorithmSlug, input, name: algorithm.name }));

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <header className="mb-8 space-y-4">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <li>
              <Link href="/interview" className="rounded hover:text-foreground">
                Interview prep
              </Link>
            </li>
            <ChevronRight className="size-3.5" aria-hidden="true" />
            <li>{TOPICS[q.topic].label}</li>
          </ol>
        </nav>
        <h1 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{q.title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className={cn(QUESTION_DIFFICULTY_STYLES[q.difficulty])}>
            {capitalize(q.difficulty)}
          </Badge>
          <Badge variant="outline">{q.kind === "concept" ? "Concept question" : "Coding question"}</Badge>
          <Badge variant="outline">{q.pattern}</Badge>
          <span className="font-mono text-xs text-muted-foreground">
            {position} / {QUESTIONS.length}
          </span>
        </div>
        <SolvedToggle slug={q.slug} />
        <ReviewButtons slug={q.slug} />
      </header>

      <div className="space-y-10">
        {q.kind === "concept" ? (
          <>
            <Section title="Short answer">
              <p className="rounded-lg border-l-2 border-primary bg-surface-2/50 px-4 py-3 leading-relaxed">
                {q.answer.short}
              </p>
            </Section>
            <Section title="Key points">
              <BulletList items={q.answer.points} />
            </Section>
          </>
        ) : (
          <>
            <Section title="Problem">
              <p className="leading-relaxed">{q.statement}</p>
              <div className="space-y-3">
                {q.examples.map((example, i) => (
                  <div key={example.input} className="rounded-lg border bg-surface p-3 text-sm">
                    <div className="mb-1 text-xs font-medium text-muted-foreground">Example {i + 1}</div>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono">
                      <dt className="text-muted-foreground">Input</dt>
                      <dd className="break-words">{example.input}</dd>
                      <dt className="text-muted-foreground">Output</dt>
                      <dd className="break-words">{example.output}</dd>
                    </dl>
                    {example.note && <p className="mt-1 text-xs text-muted-foreground">{example.note}</p>}
                  </div>
                ))}
              </div>
            </Section>

            <Section title="Hints" aria-label="Hints">
              <p className="text-sm text-muted-foreground">
                Try it first. Reveal one hint at a time, and only look at the approach when you are stuck.
              </p>
              <HintReveal hints={q.hints} />
            </Section>

            <Section title="Try it in your browser">
              <details className="group rounded-lg border bg-surface">
                <summary className="cursor-pointer select-none px-4 py-3 font-medium hover:bg-surface-2/60">
                  Open the editor and run your code against the tests
                </summary>
                <div className="border-t p-4">
                  <TryIt
                    slug={q.slug}
                    referenceCode={q.solution.code}
                    tests={full.solution.tests}
                    compare={full.compare}
                    links={tryItLinks}
                  />
                </div>
              </details>
            </Section>

            <Section title="Approach and solution">
              <details className="group rounded-lg border bg-surface">
                <summary className="cursor-pointer select-none px-4 py-3 font-medium hover:bg-surface-2/60">
                  Show the approach
                </summary>
                <div className="space-y-4 border-t px-4 py-4">
                  <BulletList items={q.approach} />
                  <dl className="flex flex-wrap gap-6 font-mono text-sm">
                    <div>
                      <dt className="text-xs text-muted-foreground">Time</dt>
                      <dd>{q.complexity.time}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Space</dt>
                      <dd>{q.complexity.space}</dd>
                    </div>
                  </dl>
                </div>
              </details>
              <details className="group rounded-lg border bg-surface">
                <summary className="cursor-pointer select-none px-4 py-3 font-medium hover:bg-surface-2/60">
                  Show the JavaScript solution
                </summary>
                <div className="space-y-2 border-t p-4">
                  <CodeBlock code={q.solution.code} />
                  <p className="text-xs text-muted-foreground">
                    This exact code is run against test cases and brute-force checks in our test suite.
                  </p>
                </div>
              </details>
            </Section>

            <Section title="Common pitfalls">
              <BulletList items={q.pitfalls} />
            </Section>
          </>
        )}

        {q.followUps?.length > 0 && (
          <Section title="Follow-up questions">
            <BulletList items={q.followUps} />
          </Section>
        )}

        <Section title="See it in action">
          {links.length > 0 ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {links.map(({ slug: algorithmSlug, note, algorithm }) => (
                <li key={algorithmSlug}>
                  <Link
                    href={`/algorithms/${algorithmSlug}`}
                    className="group flex h-full flex-col gap-1.5 rounded-xl border bg-surface p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:bg-surface-2/60"
                  >
                    <span className="flex items-center gap-2 font-medium">
                      <Play className="size-4 text-primary" aria-hidden="true" />
                      {algorithm.name}
                    </span>
                    <span className="text-sm text-muted-foreground">{note}</span>
                    <span className="mt-auto pt-1 text-xs font-medium text-primary group-hover:underline">
                      Open the visualization →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
              There’s no dedicated visualization for this one yet. It is on the roadmap, and you can
              request it with the Feedback button.
            </p>
          )}
        </Section>
      </div>

      <nav
        aria-label="More questions"
        className="mt-12 grid gap-3 border-t pt-6 sm:grid-cols-2"
      >
        {prev ? (
          <Link
            href={`/interview/${prev.slug}`}
            className="flex flex-col gap-1 rounded-xl border bg-surface p-4 transition-colors hover:bg-surface-2/60"
          >
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowLeft className="size-3.5" aria-hidden="true" /> Previous
            </span>
            <span className="font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link
            href={`/interview/${next.slug}`}
            className="flex flex-col gap-1 rounded-xl border bg-surface p-4 text-right transition-colors hover:bg-surface-2/60 sm:items-end"
          >
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              Next <ArrowRight className="size-3.5" aria-hidden="true" />
            </span>
            <span className="font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}
