"use client";

import { useId, useState } from "react";
import { Building2, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { isNavigationItemActive } from "@/lib/navigation";
import { SidebarUserMenu } from "./SidebarUserMenu";

export type DashboardNavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  items?: DashboardNavItem[];
};

type DashboardSidebarProps = {
  navMain: DashboardNavItem[];
  homeHref: string;
  portalLabel: string;
  user?: { name?: string | null; email?: string | null };
};

const activeTopLevelClass =
  "data-active:bg-white data-active:text-[#003580] data-active:font-semibold data-active:shadow-sm";

const activeSubItemClass =
  "data-active:bg-white data-active:text-[#003580] data-active:font-semibold data-active:shadow-sm data-active:[&>svg]:text-[#003580]";

function useNavGroupOpen(isActive: boolean) {
  const pathname = usePathname();
  const [manualState, setManualState] = useState<{
    pathname: string;
    open: boolean;
  } | null>(null);

  const manualOpen =
    manualState?.pathname === pathname ? manualState.open : null;
  const open = manualOpen ?? isActive;

  return {
    open,
    toggle: () => setManualState({ pathname, open: !open }),
    expand: () => setManualState({ pathname, open: true }),
  };
}

function DirectNavItem({
  item,
  isActive,
}: {
  item: DashboardNavItem;
  isActive: boolean;
}) {
  const { isMobile, setOpenMobile } = useSidebar();

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={item.title}
        render={<Link href={item.href} />}
        isActive={isActive}
        aria-current={isActive ? "page" : undefined}
        onClick={handleNavigate}
        className={cn(
          "h-9 px-2.5 text-white/85 hover:bg-white/10 hover:text-white",
          activeTopLevelClass
        )}
      >
        {isActive ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-[#0071c5]"
          />
        ) : null}
        <item.icon />
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function SubNavItem({
  item,
  depth,
}: {
  item: DashboardNavItem;
  depth: number;
}) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const panelId = useId().replace(/:/g, "");

  const isActive = isNavigationItemActive(pathname, item);
  const { open, toggle } = useNavGroupOpen(isActive);

  const hasChildren = Boolean(item.items?.length);

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  if (!hasChildren) {
    return (
      <SidebarMenuSubItem>
        <SidebarMenuSubButton
          render={<Link href={item.href} />}
          isActive={isActive}
          aria-current={isActive ? "page" : undefined}
          onClick={handleNavigate}
          className={cn(
            "h-8 px-2.5 text-white/80 hover:bg-white/10 hover:text-white",
            depth > 1 && "text-[13px]",
            activeSubItemClass
          )}
        >
          {isActive ? (
            <span
              aria-hidden="true"
              className="absolute inset-y-1.5 left-0 w-[3px] rounded-r-full bg-[#0071c5]"
            />
          ) : null}
          <item.icon />
          <span className="min-w-0 flex-1 truncate">{item.title}</span>
        </SidebarMenuSubButton>
      </SidebarMenuSubItem>
    );
  }

  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        render={<button type="button" />}
        isActive={false}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
        className={cn(
          "h-8 px-2.5 font-medium hover:bg-white/10 hover:text-white",
          isActive
            ? "bg-white/15 text-white [&>svg]:text-[#8ec5f7]"
            : "text-white/90",
          depth > 1 && "text-[13px]"
        )}
      >
        <item.icon />
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
        <ChevronRight
          className={cn(
            "ml-auto shrink-0 text-white/60 transition-transform duration-200",
            open && "rotate-90"
          )}
        />
      </SidebarMenuSubButton>

      {open && item.items ? (
        <SidebarMenuSub
          id={panelId}
          className="mt-1 animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none"
        >
          {item.items.map((child, index) => (
            <SubNavItem
              key={`${child.title}-${child.href}-${index}`}
              item={child}
              depth={depth + 1}
            />
          ))}
        </SidebarMenuSub>
      ) : null}
    </SidebarMenuSubItem>
  );
}

function CollapsibleNavItem({ item }: { item: DashboardNavItem }) {
  const pathname = usePathname();
  const { isMobile, state, setOpen } = useSidebar();
  const panelId = useId().replace(/:/g, "");

  const isGroupActive = isNavigationItemActive(pathname, item);
  const { open, toggle, expand } = useNavGroupOpen(isGroupActive);

  const handleToggle = () => {
    if (state === "collapsed" && !isMobile) {
      setOpen(true);
      expand();
      return;
    }
    toggle();
  };

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={item.title}
        isActive={false}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={handleToggle}
        className={cn(
          "h-9 px-2.5 font-medium hover:bg-white/10 hover:text-white",
          isGroupActive
            ? "bg-white/15 font-semibold text-white shadow-sm [&>svg]:text-[#8ec5f7]"
            : open
              ? "bg-white/5 text-white"
              : "text-white/85"
        )}
      >
        {isGroupActive ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-[#6bb9f0]"
          />
        ) : null}
        <item.icon />
        <span className="min-w-0 flex-1 truncate">{item.title}</span>
        <ChevronRight
          className={cn(
            "ml-auto shrink-0 text-white/60 transition-transform duration-200",
            open && "rotate-90"
          )}
        />
      </SidebarMenuButton>

      {open && item.items ? (
        <SidebarMenuSub
          id={panelId}
          className="mt-1 gap-0.5 animate-in fade-in-0 slide-in-from-top-1 duration-200 motion-reduce:animate-none"
        >
          {item.items.map((subItem, index) => (
            <SubNavItem
              key={`${subItem.title}-${subItem.href}-${index}`}
              item={subItem}
              depth={1}
            />
          ))}
        </SidebarMenuSub>
      ) : null}
    </SidebarMenuItem>
  );
}

export function DashboardSidebar({
  navMain,
  homeHref,
  portalLabel,
  user,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar
      variant="sidebar"
      collapsible="icon"
      className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      <SidebarHeader className="border-b border-sidebar-border px-3 py-3 group-data-[collapsible=icon]:p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={portalLabel}
              render={<Link href={homeHref} />}
              onClick={handleNavigate}
              className="text-white hover:bg-white/10 hover:text-white"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#003580] shadow-sm group-data-[collapsible=icon]:size-8">
                <Building2 className="size-[18px]" />
              </div>

              <div className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate text-[15px] font-bold tracking-tight text-white">
                  Booking<span className="text-[#8ec5f7]">Hotel</span>
                </span>
                <span className="truncate text-[11px] font-medium uppercase tracking-[0.08em] text-white/60">
                  {portalLabel}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className="px-3 py-2 group-data-[collapsible=icon]:px-2">
          <SidebarGroupLabel className="px-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/50">
            Main Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {navMain.map((item, index) =>
                item.items?.length ? (
                  <CollapsibleNavItem
                    key={`${item.title}-${item.href}-${index}`}
                    item={item}
                  />
                ) : (
                  <DirectNavItem
                    key={`${item.title}-${item.href}-${index}`}
                    item={item}
                    isActive={isNavigationItemActive(pathname, item)}
                  />
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarUserMenu user={user} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
