import Sidebar from "@/components/layout/Sidebar";
import MobileMenu from "@/components/layout/MobileMenu";
import EmailLimitBanner from "@/components/ui/limits/EmailLimitBanner";
import TrialBanner from "@/components/ui/limits/TrialBanner";
import { DemoModeBanner } from "@/components/demo/DemoModeBanner";
import { CopilotTourOverlay } from "@/components/tour";
import { DashboardProviders } from "@/lib/providers";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";

export default function AppLayout({ children }: { children: React.ReactNode }) {


  return (
    <>
    {/* Apply a saved dark theme before the dashboard paints. */}
    <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
    <DashboardProviders>
      <div className="flex flex-col md:flex-row min-h-dvh md:h-dvh md:overflow-hidden">
        {/* Desktop Sidebar - Hidden on mobile */}
        <div className="hidden md:block">
          <Sidebar />
        </div>
        {/* Mobile Menu */}
        <MobileMenu />
        {/* Main Content */}
        <main id="dashboard-main" className="flex-1 md:min-h-0 md:overflow-y-auto bg-canvas w-full md:w-auto pb-20 md:pb-0">
          <DemoModeBanner />
          <TrialBanner />
          <EmailLimitBanner />
          {children}
        </main>
        <CopilotTourOverlay />
      </div>
    </DashboardProviders>
    </>
  );
}
