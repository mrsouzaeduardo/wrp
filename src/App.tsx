import React, { useState, useEffect } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import About from "./components/About";
import Portfolio from "./components/Portfolio";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import AdminLoginModal from "./components/AdminLoginModal";
import AdminDashboardModal from "./components/AdminDashboardModal";

export default function App() {
  const [activeSection, setActiveSection] = useState<string>("inicio");
  const [adminUser, setAdminUser] = useState<any>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);

  // Load admin session from localStorage for persistence on reload
  useEffect(() => {
    const saved = localStorage.getItem("wrp_admin_session");
    if (saved) {
      try {
        setAdminUser(JSON.parse(saved));
      } catch (e) {
        console.error("Erro ao autenticar sessão salva:", e);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("wrp_admin_session");
    setAdminUser(null);
  };

  const navigateToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setActiveSection(id);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["inicio", "sobre", "portfolio", "contato"];
      const scrollPosition = window.scrollY + 200; // Offset for header highlighting

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="font-sans antialiased text-gray-900 bg-white min-h-screen selection:bg-blue-600/30">
      {/* Absolute high-fidelity Header */}
      <Header
        onNavigate={navigateToSection}
        activeSection={activeSection}
        adminUser={adminUser}
        onLogout={handleLogout}
        onOpenLogin={() => setLoginModalOpen(true)}
        onOpenDashboard={() => setDashboardOpen(true)}
      />

      {/* Main Structural Layout Sections (Single-view layout scroll pattern) */}
      <main className="w-full">
        {/* Hero Section */}
        <Hero onNavigate={navigateToSection} />

        {/* History / About */}
        <About adminUser={adminUser} />

        {/* Dynamic Portfolio */}
        <Portfolio adminUser={adminUser} />

        {/* Contact details */}
        <Contact />
      </main>

      {/* Footer */}
      <Footer
        onNavigate={navigateToSection}
        adminUser={adminUser}
        onLogout={handleLogout}
        onOpenLogin={() => setLoginModalOpen(true)}
      />

      {/* Floating WhatsApp Action Button */}
      <WhatsAppButton />

      {/* Administrative Login Drawer/Modal */}
      <AdminLoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={(user) => {
          setAdminUser(user);
          setDashboardOpen(true);
        }}
      />

      {/* Centralized Admin Dashboard Modal */}
      {adminUser && (
        <AdminDashboardModal
          isOpen={dashboardOpen}
          onClose={() => setDashboardOpen(false)}
          adminUser={adminUser}
        />
      )}
    </div>
  );
}
