import {
  Atom,
  BookOpenText,
  Brain,
  ChartLineUp,
  Circuitry,
  CloudCheck,
  Cube,
  GithubLogo,
  GlobeSimple,
  Heartbeat,
  LinkedinLogo,
  ShareNetwork,
  ShieldCheck,
  Pulse,
  Watch,
} from "@phosphor-icons/react/dist/ssr";
import type { Icon } from "@phosphor-icons/react";
import type { ComponentType } from "react";
import { SiGooglescholar, SiOrcid, SiResearchgate } from "react-icons/si";

/** Keys match ICONS in packages/content/src/collections.ts. */
const interestIcons: Record<string, Icon> = {
  shield: ShieldCheck,
  circuit: Circuitry,
  pulse: Pulse,
  blocks: Cube,
  network: ShareNetwork,
  devices: Watch,
  brain: Brain,
  atom: Atom,
  heart: Heartbeat,
  cloud: CloudCheck,
  chart: ChartLineUp,
  book: BookOpenText,
};

export function InterestIcon({ name, className }: { name: string; className?: string }) {
  const Drawing = interestIcons[name] ?? Atom;
  return <Drawing weight="duotone" className={className} aria-hidden />;
}

/** Keys match LINK_KINDS in packages/content/src/site.ts. */
const profileIcons: Record<string, ComponentType<{ className?: string }>> = {
  scholar: SiGooglescholar,
  orcid: SiOrcid,
  researchgate: SiResearchgate,
  linkedin: (props) => <LinkedinLogo weight="fill" {...props} />,
  github: (props) => <GithubLogo weight="fill" {...props} />,
};

export function ProfileIcon({ kind, className }: { kind: string; className?: string }) {
  const Logo = profileIcons[kind];
  return <span aria-hidden>{Logo ? <Logo className={className} /> : <GlobeSimple className={className} />}</span>;
}
