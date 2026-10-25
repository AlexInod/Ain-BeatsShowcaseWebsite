import { StartScreen } from "@/components/StartScreen";
import { site } from "@/content/site";

export default function StartPage() {
  return <StartScreen name={site.handle} href="/browse" />;
}
