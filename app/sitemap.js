import { SITE_URL } from "@/lib/site-url";
import { listSlugs } from "@/algorithms/registry";
import { listQuestionSlugs } from "@/data/interview";

export default function sitemap() {
  const pages = ["", "/algorithms", "/about", "/interview", ...listSlugs().map((s) => `/algorithms/${s}`), ...listQuestionSlugs().map((s) => `/interview/${s}`)];
  return pages.map((path) => ({ url: `${SITE_URL}${path}` }));
}
