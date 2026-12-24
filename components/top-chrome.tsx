import { TopBar } from "@/components/top-bar";
import { fetchGithubActivity } from "@/lib/github";

/** The top bar with its facts, which come from the same cached GitHub request as the graph. */
export async function TopChrome({ activePath, slug }: { activePath: string; slug?: string }) {
  const activity = await fetchGithubActivity();

  return <TopBar activePath={activePath} slug={slug} facts={activity?.facts ?? []} />;
}
