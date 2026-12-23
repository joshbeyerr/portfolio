import { WorkMosaic } from "@/components/work-mosaic";
import { SiteFooter } from "@/components/site-footer";
import { Page } from "@/components/page";
import { TopChrome } from "@/components/top-chrome";
import { IntroAnimationProvider } from "@/components/intro-animation";
import { fetchGithubActivity } from "@/lib/github";

export default async function WorkPage() {
  const activity = await fetchGithubActivity();

  return (
    <Page>
      <TopChrome activePath="/work" />
      <IntroAnimationProvider>
        <WorkMosaic activity={activity} />
      </IntroAnimationProvider>
      <SiteFooter />
    </Page>
  );
}
