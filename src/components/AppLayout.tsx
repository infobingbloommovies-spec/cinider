import { ReactNode, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import TopBar from "./TopBar";
import SideNav, { SIDEBAR_CHANGE_EVENT } from "./SideNav";
import BottomNav from "./BottomNav";
import Footer from "./Footer";
import InlineAdRow from "./InlineAdRow";


interface AppLayoutProps {
  children: ReactNode;
  hideNav?: boolean;
  hideFooter?: boolean;
}

const NO_END_AD = [
  "/my-downloads", "/profile", "/signin", "/welcome", "/onboarding",
  "/faq", "/investors", "/ways-to-watch", "/corporate", "/legal-notices",
  "/help", "/jobs", "/terms", "/contact", "/only-on-cinider",
  "/redeem", "/privacy", "/speed-test", "/ad-choices", "/media",
  "/gift-cards", "/cookie-preferences", "/legal-guarantee", "/follow-us",
  "/install", "/search",
];

const AppLayout = ({ children, hideNav, hideFooter }: AppLayoutProps) => {
  const { pathname } = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try { return localStorage.getItem("cinider:tv:sidebar-collapsed") === "true"; } catch { return false; }
  });

  useEffect(() => {
    const onSidebarChange = (event: Event) => setSidebarCollapsed((event as CustomEvent<boolean>).detail);
    window.addEventListener(SIDEBAR_CHANGE_EVENT, onSidebarChange);
    return () => window.removeEventListener(SIDEBAR_CHANGE_EVENT, onSidebarChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  if (hideNav) return <>{children}</>;

  const showEndAd = !NO_END_AD.some((p) => pathname.startsWith(p));
  const FOOTER_ROUTES = ["/", "/home", "/settings"];
  const showFooter = !hideFooter && FOOTER_ROUTES.includes(pathname);

  const hideSidebar = pathname.startsWith("/search");
  return (
    <div className="min-h-screen bg-app">
      {!hideSidebar && <SideNav />}
      <TopBar />
      <div className={hideSidebar ? "" : sidebarCollapsed ? "md:pl-[88px]" : "md:pl-[280px]"}>
        <div className="pt-12 md:pt-14" />
        <main className="pb-16 md:pb-0 max-w-[1600px] mx-auto">
          {children}
          {showEndAd && (
            <section aria-label="Advertisement" className="m-0 p-0 leading-none">
              <InlineAdRow slot={13} />
            </section>
          )}
        </main>
        {showFooter && <Footer />}
      </div>
      <BottomNav />
      
    </div>
  );
};

export default AppLayout;
