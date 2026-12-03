import Link from "next/link";
import { company } from "@/content/site";
import { Logo } from "./Logo";

/** One simple bar: logo, the toll-free and Peninsula numbers, copyright. */
export function Footer() {
  const numbers = [company.phones.tollFree, company.phones.peninsula];
  return (
    <footer className="border-t border-bone-50/[0.08] bg-ink-950 text-bone-50">
      <div className="container-x flex flex-col gap-6 py-8 md:flex-row md:items-center md:justify-between">
        <Link href="/" aria-label="Network Resource home" className="shrink-0">
          <Logo />
        </Link>
        <ul className="flex flex-wrap gap-x-8 gap-y-2 text-[0.95rem]">
          {numbers.map((p) => (
            <li key={p.label}>
              <span className="text-mist-500">{p.label} </span>
              <a href={`tel:${p.tel}`} className="font-semibold text-bone-50 transition-colors hover:text-blue-300">
                {p.display}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-[0.85rem] text-mist-500">© {new Date().getFullYear()} Network Resource</p>
      </div>
    </footer>
  );
}
