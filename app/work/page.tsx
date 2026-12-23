import { WorkMosaic } from "@/components/work-mosaic";
import { TopChrome } from "@/components/top-chrome";
import { IntroAnimationProvider } from "@/components/intro-animation";
import { fetchGithubActivity } from "@/lib/github";

export default async function WorkPage() {
  const activity = await fetchGithubActivity();

  return (
    <main className="content-page">
      <TopChrome activePath="/work" />
      <IntroAnimationProvider>
        <WorkMosaic activity={activity} />
      </IntroAnimationProvider>
    </main>
  );
}
