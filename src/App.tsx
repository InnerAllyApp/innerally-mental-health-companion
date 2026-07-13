import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { SessionProvider } from "@/contexts/SessionContext";
import { AnalyticsErrorBoundary } from "@/lib/analytics/errorBoundary";
import { OfflineNotice } from "@/components/shared/OfflineNotice";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import SelectBody from "./pages/SelectBody";
import SelectEnergy from "./pages/SelectEnergy";
import Suggestion from "./pages/Suggestion";
import Anchor from "./pages/Anchor";
import Engage from "./pages/Engage";
import Integrate from "./pages/Integrate";
import NotFound from "./pages/NotFound";
import PrivacyPage from "./pages/PrivacyPage";

const queryClient = new QueryClient();

const App = () => (
  <AnalyticsErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SessionProvider>
          <TooltipProvider>
            <OfflineNotice />
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/select-body" element={<SelectBody />} />
                <Route path="/select-energy" element={<SelectEnergy />} />
                <Route path="/suggestion" element={<Suggestion />} />
                <Route path="/anchor" element={<Anchor />} />
                <Route path="/engage" element={<Engage />} />
                <Route path="/integrate" element={<Integrate />} />
                <Route path="/privacy" element={<PrivacyPage />} />
                {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </TooltipProvider>
        </SessionProvider>
      </AuthProvider>
    </QueryClientProvider>
  </AnalyticsErrorBoundary>
);

export default App;
