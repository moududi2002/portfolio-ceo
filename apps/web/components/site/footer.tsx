import { LINK_KINDS, type Site } from "@portfolio/content";
import { ProfileIcon } from "@/components/icons";

export function SiteFooter({ site }: { site: Site }) {
  return (
    <footer className="border-t border-line bg-white">
      <div className="shell flex flex-col gap-5 py-8 text-soft sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <ul className="-mx-2.5 flex flex-wrap">
          {site.links.map(({ kind, url }) => (
            <li key={url}>
              <a href={url} target="_blank" rel="noopener me" className="grid size-11 place-items-center text-xl transition-colors hover:text-tie">
                <ProfileIcon kind={kind} />
                <span className="sr-only">{LINK_KINDS.find((item) => item.value === kind)?.label ?? url}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
