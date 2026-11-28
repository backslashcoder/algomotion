import { SITE_URL } from "@/lib/site-url";
import { listSlugs } from "@/algorithms/registry";
import { listQuestionSlugs } from "@/data/interview";
import { STUDY_PATHS } from "@/data/interview/paths";

export default function sitemap() {
  const pages = ["", "/algorithms", "/about", "/interview", "/interview/paths", ...STUDY_PATHS.map((p) => `/interview/paths/${p.id}`), ...listSlugs().map((s) => `/algorithms/${s}`), ...listQuestionSlugs().map((s) => `/interview/${s}`)];
  return pages.map((path) => ({ url: `${SITE_URL}${path}` }));
}
