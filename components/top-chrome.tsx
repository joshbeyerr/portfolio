import { TopBar } from "@/components/top-bar";
import { fetchGithubActivity } from "@/lib/github";

/** The top bar with its facts, which come from the same cached GitHub request as the graph. */
export async function TopChrome({ activePath }: { activePath: string }) {
  const activity = await fetchGithubActivity();

  return <TopBar activePath={activePath} facts={activity?.facts ?? []} />;
}
