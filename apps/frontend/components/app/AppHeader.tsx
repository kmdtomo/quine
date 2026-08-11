"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Grid2X2Icon,
  HomeIcon,
  LinkIcon,
  LogOutIcon,
  PencilIcon,
  SearchIcon,
} from "lucide-react";

import {
  useAuthActions,
  useConvexAuth,
} from "@convex-dev/auth/react";
import { api } from "@convex/_generated/api";
import { useQuery } from "convex/react";

import { CreateItemDialog } from "@/components/app/CreateItemDialog";
import { QuineLogo } from "@/components/brand/QuineLogo";
import { cn } from "@/lib/utils";
import {
  getViewerHomeHref,
  VIEWER_HOME_RESOLVER_HREF,
} from "@/lib/viewer-home-route";

type AppHeaderItem = "home" | "products" | "search" | "create";

type AppHeaderProps = {
  guided?: boolean;
  guideHref?: string;
};

const navItems = [
  {
    key: "home",
    label: "Home",
    icon: HomeIcon,
  },
  {
    key: "products",
    label: "Products",
    href: "/products",
    icon: Grid2X2Icon,
  },
  {
    key: "search",
    label: "Search",
    href: "/users",
    icon: SearchIcon,
  },
  {
    key: "create",
    label: "Create new",
    icon: PencilIcon,
  },
] satisfies {
  href?: string;
  key: AppHeaderItem;
  label: string;
  icon: typeof HomeIcon;
}[];

export function AppHeader({
  guided = false,
  guideHref = VIEWER_HOME_RESOLVER_HREF,
}: AppHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { signOut } = useAuthActions();
  const { isAuthenticated, isLoading } = useConvexAuth();
  const viewer = useQuery(api.users.getMe, isAuthenticated ? {} : "skip");
  const viewerHomeHref = getViewerHomeHref({
    isAuthenticated: isAuthenticated && !isLoading,
    username: viewer?.username,
  });
  const activeItem = getActiveItem(pathname);
  const [createOpen, setCreateOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function copyPageLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  async function handleSignOut() {
    if (signingOut) {
      return;
    }

    setSigningOut(true);
    await signOut();
    router.replace("/");
  }

  return (
    <>
      <header className="pointer-events-none fixed top-3 right-0 left-0 z-[60] h-14">
        <div className="mx-auto grid h-full max-w-[1400px] grid-cols-[1fr_auto_1fr] items-center gap-5 px-10">
          <div
            className={cn(
              "pointer-events-auto flex items-center justify-self-start transition",
              guided && "opacity-35 grayscale",
            )}
          >
            <QuineLogo href={viewerHomeHref} priority />
          </div>

          <nav className="pointer-events-auto flex items-center justify-center">
            <ul className="flex items-center gap-10">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = !guided && item.key === activeItem;
                const guide = guided && item.key === "home";
                const className = cn(
                  "relative flex rounded-lg p-2 text-[#6A6A6A] transition hover:text-white",
                  active && "text-primary",
                  guide && "text-primary",
                );

                const content = (
                  <>
                    <Icon className="size-5" aria-hidden="true" />
                    {active ? (
                      <span className="absolute -bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-primary to-[#11998E]" />
                    ) : null}
                    {guide ? (
                      <span className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 rounded-full bg-white px-5 py-1 text-[11px] font-bold tracking-[0.08em] whitespace-nowrap text-[#0d0d0d] shadow-[0_4px_16px_rgba(0,0,0,0.35)] before:absolute before:-top-1 before:left-1/2 before:size-2 before:-translate-x-1/2 before:rotate-45 before:bg-white">
                        Next
                      </span>
                    ) : null}
                  </>
                );

                if (item.key === "home") {
                  return (
                    <li key={item.key}>
                      <Link
                        href={guided ? guideHref : viewerHomeHref}
                        className={className}
                        aria-label={item.label}
                      >
                        {content}
                      </Link>
                    </li>
                  );
                }

                if (item.key === "create") {
                  if (!isAuthenticated) {
                    return null;
                  }

                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        className={className}
                        aria-label={item.label}
                        onClick={() => setCreateOpen(true)}
                      >
                        {content}
                      </button>
                    </li>
                  );
                }

                if (item.href) {
                  return (
                    <li key={item.key}>
                      <Link href={item.href} className={className} aria-label={item.label}>
                        {content}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={item.key}>
                    <button type="button" className={className} aria-label={item.label}>
                      {content}
                    </button>
                  </li>
                );
              })}

              <li>
                <button
                  type="button"
                  className="relative flex rounded-lg p-2 text-[#6A6A6A] transition hover:text-white"
                  aria-label="Copy page link"
                  onClick={copyPageLink}
                >
                  <LinkIcon className="size-5" aria-hidden="true" />
                  {copied ? (
                    <span className="absolute top-[calc(100%+10px)] left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 text-[11px] font-bold whitespace-nowrap text-[#0d0d0d] shadow-[0_4px_16px_rgba(0,0,0,0.35)]">
                      Copied
                    </span>
                  ) : null}
                </button>
              </li>
            </ul>
          </nav>

          <div className="pointer-events-auto flex items-center justify-self-end">
            {isAuthenticated && !guided ? (
              <button
                type="button"
                className="inline-flex h-9 items-center gap-1.5 px-1 text-xs font-medium text-white/45 transition hover:text-white disabled:pointer-events-none disabled:opacity-45"
                disabled={signingOut}
                onClick={() => void handleSignOut()}
              >
                <LogOutIcon
                  data-icon="inline-start"
                  className="size-3.5"
                  aria-hidden="true"
                />
                {signingOut ? "Signing out..." : "Log out"}
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <CreateItemDialog
        open={createOpen}
        productHref="/products/new"
        techStackHref="/tech-stack/edit"
        onOpenChange={setCreateOpen}
      />
    </>
  );
}

function getActiveItem(pathname: string): AppHeaderItem | null {
  if (pathname === "/users") {
    return "search";
  }

  if (
    pathname === "/products/new" ||
    (pathname.startsWith("/products/") && pathname.endsWith("/edit")) ||
    pathname === "/tech-stack/edit"
  ) {
    return "create";
  }

  if (pathname === "/products") {
    return "products";
  }

  const segments = pathname.split("/").filter(Boolean);
  const profileSegment = segments[0];
  if (!profileSegment || !isProfileSegment(profileSegment)) {
    return null;
  }

  return segments.length === 1 ? "home" : "products";
}

function isProfileSegment(segment: string) {
  try {
    return decodeURIComponent(segment).startsWith("@");
  } catch {
    return false;
  }
}
