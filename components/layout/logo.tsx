import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" aria-label="redflag, về Dashboard" className="flex min-h-10 items-center gap-2 font-mono text-lg font-semibold">
      <svg aria-hidden viewBox="0 0 24 24" className="size-7">
        <path d="M3 2h2v20H3z" fill="var(--ink)" />
        <path d="M5 3h16l-4 5.5 4 5.5H5z" fill="var(--accent)" />
      </svg>
      redflag
    </Link>
  );
}
