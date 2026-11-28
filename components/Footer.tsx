import type { Dictionary } from "@/lib/dictionaries";

export function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className="mt-24 border-t border-ink/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-ink-soft sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} {dict.footer.rights}
        </p>
        <p>{dict.footer.demoNote}</p>
      </div>
    </footer>
  );
}
