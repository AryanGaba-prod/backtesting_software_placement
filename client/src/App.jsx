import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import PublicLayout from "./components/layout/Layout";
import PrivateLayout from "./components/layout/PrivateLayout";
import PageLoader from "./components/common/PageLoader"; 
import NotFoundPage from "./pages/NotFoundPage";

// ── Public pages ──
const HomePage = lazy(() => import("./pages/home/Home"));
const LoginPage = lazy(() => import("./features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("./features/auth/pages/RegisterPage"));
const OtpFormPage = lazy(() => import("./features/auth/pages/OtpFormPage"));
const ForgotPasswordEmailPage = lazy(() =>
  import("./features/auth/pages/ForgotPasswordEmailPage")
);
const ResetPasswordPage = lazy(() =>
  import("./features/auth/pages/ResetPasswordPage").then((m) => ({
    default: m.ResetPasswordPage, // named export
  }))
);
const Pricing = lazy(() => import("./pages/pricing/Pricing"));
const TermsAndConditions = lazy(() => import("./pages/TermsAndConditions"));
const About = lazy(() => import("./pages/About"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));

// ── Private pages ──
const DashboardPage = lazy(() =>
  import("./features/dashboard/pages/DashboardPage")
);
const Contact = lazy(() => import("./features/contact/pages/Contact"));
const ChangeEmailPage = lazy(() =>
  import("./features/auth/pages/ChangeEmailPage")
);
const ChangePasswordPage = lazy(() =>
  import("./features/auth/pages/ChangePasswordPage")
);
const ProfilePage = lazy(() => import("./pages/ProfilePage"));

const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="top-center" theme="dark" expand={false} visibleToasts={3} />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/verify-otp" element={<OtpFormPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordEmailPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/pricing" element={<Pricing />} />
            <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          </Route>

          <Route element={<PrivateLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/change-email" element={<ChangeEmailPage />} />
            <Route path="/change-password" element={<ChangePasswordPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default App;