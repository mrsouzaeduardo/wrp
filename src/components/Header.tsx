import React, { useState, useEffect } from "react";
import BrandingLogo from "./BrandingLogo";
import { Phone, Mail, Menu, X, ArrowUpRight, Lock, LogOut, Terminal } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getSiteConfig } from "../utils/config";

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  adminUser: any;
  onLogout: () => void;
  onOpenLogin: () => void;
  onOpenDashboard?: () => void;
}

export default function Header({ onNavigate, activeSection, adminUser, onLogout, onOpenLogin, onOpenDashboard }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [config, setConfig] = useState(getSiteConfig());

  useEffect(() => {
    const handleUpdate = () => {
      setConfig(getSiteConfig());
    };
    window.addEventListener("wrp_config_updated", handleUpdate);
    return () => window.removeEventListener("wrp_config_updated", handleUpdate);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { id: "inicio", label: "Início" },
    { id: "sobre", label: "História & CREA" },
    { id: "portfolio", label: "Portfólio" },
    { id: "contato", label: "Contatos" }
  ];

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header
      id="main-app-header"
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-md shadow-md border-b border-gray-100 py-3"
          : "bg-transparent py-5"
      }`}
    >
      {/* Top micro-bar for direct premium trust contacts, hidden on mobile */}
      <div className="hidden md:block max-w-7xl mx-auto px-6 mb-2 border-b border-gray-200/45 pb-2 text-xs text-gray-500 font-mono">
        <div className="flex justify-between items-center">
          <div className="flex gap-6">
            <span className="flex items-center gap-1.5 hover:text-amber-600 transition-colors">
              <Phone size={12} className="text-amber-600" /> {config.phoneFormatted}
            </span>
            <span className="flex items-center gap-1.5 hover:text-amber-600 transition-colors">
              <Mail size={12} className="text-amber-600" /> {config.email}
            </span>
          </div>
          <div className="flex gap-4 items-center">
            {adminUser ? (
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-[10px] text-slate-800 font-sans font-bold uppercase tracking-wider">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Painel Conectado</span>
                {onOpenDashboard && (
                  <button
                    onClick={onOpenDashboard}
                    className="text-slate-900 hover:text-amber-600 hover:bg-white transition-all flex items-center gap-1 cursor-pointer font-extrabold border-l border-slate-300 ml-2 pl-2 "
                  >
                    <Terminal size={10} className="text-amber-605 text-amber-500" /> Escritório Digital
                  </button>
                )}
                <button
                  onClick={onLogout}
                  className="text-rose-600 hover:text-rose-800 transition-colors flex items-center gap-1 cursor-pointer font-extrabold border-l border-slate-300 ml-2 pl-2 "
                  title="Sair do modo administrador"
                >
                  <LogOut size={10} /> Sair
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenLogin}
                className="flex items-center gap-1 text-slate-500 hover:text-slate-900 font-extrabold tracking-widest uppercase transition-colors cursor-pointer mr-2"
              >
                <Lock size={11} className="text-amber-500" /> Área Restrita
              </button>
            )}
            <span>Responsável Técnico: <strong className="text-slate-800 font-sans">Eng. Wilian Ramos ({config.crea})</strong></span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" title="CREA Ativo"></span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
        {/* Dynamic Logo integration */}
        <a href="#inicio" onClick={(e) => { e.preventDefault(); handleNavClick("inicio"); }} className="focus:outline-none">
          <BrandingLogo size="sm" />
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`text-xs font-semibold tracking-widest uppercase transition-all relative py-1.5 cursor-pointer ${
                activeSection === item.id
                  ? "text-slate-900"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {item.label}
              {activeSection === item.id && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute bottom-0 left-0 w-full h-[2px] bg-slate-900"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* Header CTA Button */}
        <div className="hidden lg:flex items-center gap-4">
          <button
            onClick={() => handleNavClick("contato")}
            className="group inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold tracking-widest uppercase px-6 py-3 rounded-none shadow-sm hover:shadow transition-all duration-300 transform active:scale-95 cursor-pointer"
          >
            Solicitar Orçamento
            <ArrowUpRight size={14} className="text-amber-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden text-slate-800 hover:text-amber-500 p-1.5 focus:outline-none cursor-pointer"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden w-full bg-white border-t border-gray-100 overflow-hidden shadow-lg absolute top-full left-0 z-40"
          >
            <div className="px-6 py-6 flex flex-col gap-5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`text-left text-sm font-semibold uppercase tracking-wider py-1.5 border-b border-gray-50 transition-colors cursor-pointer ${
                    activeSection === item.id ? "text-slate-900 pl-2 border-l-2 border-amber-600" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}

               <div className="pt-4 flex flex-col gap-3 font-mono text-[11px] text-gray-500">
                <span className="flex items-center gap-2.5">
                  <Phone size={14} className="text-amber-500" /> {config.phoneFormatted}
                </span>
                <span className="flex items-center gap-2.5">
                  <Mail size={14} className="text-amber-500" /> {config.email}
                </span>
                
                {adminUser ? (
                  <div className="flex flex-col gap-2 bg-amber-500/10 border border-amber-500/30 p-2.5 my-2">
                    <span className="flex items-center gap-2 text-xs font-bold font-sans text-slate-800 uppercase tracking-wider">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                      Administrador Conectado
                    </span>
                    <div className="flex gap-2">
                      {onOpenDashboard && (
                        <button
                          onClick={() => {
                            setMobileMenuOpen(false);
                            onOpenDashboard();
                          }}
                          className="flex-1 text-center text-slate-900 bg-white border border-slate-300 hover:text-amber-700 transition-colors cursor-pointer font-bold font-sans text-xs py-1.5"
                        >
                          Escritório Digital
                        </button>
                      )}
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onLogout();
                        }}
                        className="flex-1 text-center text-rose-600 hover:text-rose-800 transition-colors cursor-pointer font-bold font-sans text-xs border border-rose-250 bg-white py-1.5"
                      >
                        Sair
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenLogin();
                    }}
                    className="flex items-center justify-center gap-2 text-slate-700 bg-slate-100 hover:bg-slate-200 font-bold border border-slate-200 py-2.5 my-2 text-xs font-sans uppercase tracking-widest cursor-pointer"
                  >
                    <Lock size={12} className="text-amber-600" /> Acesso Administrativo
                  </button>
                )}

                <div className="border-t border-gray-100 pt-3 mt-1">
                  Responsável Técnico:<br/>
                  <strong className="text-gray-700 text-xs font-sans">Eng. Wilian Ramos ({config.crea})</strong>
                </div>
              </div>

              <button
                onClick={() => handleNavClick("contato")}
                className="w-full text-center bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold tracking-widest uppercase py-3.5 rounded-none mt-2 cursor-pointer"
              >
                Solicitar Orçamento
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
