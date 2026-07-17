import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/home/Home";
import PublicLayout from "./components/layout/Layout";
import AuthPage from "./features/auth/pages/AuthPage";
import Pricing from "./pages/pricing/Pricing";
import TermsAndConditions from "./pages/TermsAndConditions";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import { Toaster } from "sonner";
import DashboardPage from "./features/dashboard/pages/DashboardPage";


const App = () => {

  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        theme="dark"
        expand={false}
        visibleToasts={3}
      />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/terms-and-conditions"
            element={<TermsAndConditions />}
          />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
