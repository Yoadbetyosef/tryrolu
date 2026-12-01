import { SvgSprite } from "@/components/home/svg-sprite";
import { Intro } from "@/components/home/intro";
import { SiteHeader } from "@/components/home/site-header";
import { Hero } from "@/components/home/hero";
import { Treatments } from "@/components/home/treatments";
import { MenuDialog } from "@/components/home/menu-dialog";
import { SiteBehaviour } from "@/components/home/site-behaviour";
import { OptionsBar } from "@/components/home/options-bar";

export default function Home() {
  return (
    <>
      <SvgSprite />
      <Intro />
      <SiteHeader />
      <Hero />
      <Treatments />
      <MenuDialog />
      <SiteBehaviour />
      <OptionsBar />
    </>
  );
}
