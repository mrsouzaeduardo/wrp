import React, { useState, useEffect } from "react";
import BrandingLogo from "./BrandingLogo";
import { ArrowUp, Instagram, ShieldCheck } from "lucide-react";
import { getSiteConfig } from "../utils/config";

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  adminUser: any;
  onLogout: () => void;
  onOpenLogin: () => void;
}

export default function Footer({ onNavigate, adminUser, onLogout, onOpenLogin }: FooterProps) {
  const [config, setConfig] = useState(getSiteConfig());

  useEffect(() => {
    const handleUpdate = () => {
      setConfig(getSiteConfig());
    };
    window.addEventListener("wrp_config_updated", handleUpdate);
    return () => window.removeEventListener("wrp_config_updated", handleUpdate);
  }, []);
  const scrollUp = () => {
    onNavigate("inicio");
  };

  return (
    <footer id="main-app-footer" className="bg-slate-950 text-white border-t border-slate-900 py-16 font-sans relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start pb-12 border-b border-slate-900">
          {/* Logo Column */}
          <div className="md:col-span-5 flex flex-col items-start gap-4">
            <BrandingLogo variant="stacked" light={true} size="md" className="!items-start !text-left" />
            <p className="text-xs text-slate-500 max-w-sm mt-3 leading-relaxed font-normal">
              Oferecemos agilidade, confiabilidade, pontualidade e segurança desde a criação do projeto arquitetônico e estrutural até a conclusão final e entrega das chaves.
            </p>
          </div>

          {/* Quick link Navigation Column */}
          <div className="md:col-span-3 text-left">
            <h4 className="text-[10px] font-bold font-mono uppercase tracking-[0.25em] text-slate-400 mb-5">Navegação</h4>
            <ul className="space-y-3.5 text-xs text-slate-400 font-bold uppercase tracking-wider">
              {[
                { id: "inicio", label: "Início / Topo" },
                { id: "sobre", label: "Nossa História & CREA" },
                { id: "portfolio", label: "Obras Concluídas" },
                { id: "contato", label: "Contatos Comerciais" }
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => onNavigate(link.id)}
                    className="hover:text-amber-500 transition-colors cursor-pointer text-left text-[10px]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
              <li>
                {adminUser ? (
                  <button
                    onClick={onLogout}
                    className="text-rose-400 hover:text-rose-500 transition-colors cursor-pointer text-left text-[10px] font-bold"
                  >
                    Sair do Painel
                  </button>
                ) : (
                  <button
                    onClick={onOpenLogin}
                    className="text-amber-500/80 hover:text-amber-400 transition-colors cursor-pointer text-left text-[10px] flex items-center gap-1 font-bold"
                  >
                    Acesso Restrito
                  </button>
                )}
              </li>
            </ul>
          </div>

          {/* Verification Details Column */}
          <div className="md:col-span-4 text-left">
            <h4 className="text-[10px] font-bold font-mono uppercase tracking-[0.25em] text-slate-400 mb-5">Rigor de Engenharia</h4>
            <div className="space-y-4 bg-slate-900/40 border border-slate-800/80 p-5 rounded-none">
              <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                <ShieldCheck size={16} className="text-amber-505 text-amber-500" />
                <span>Responsável Técnico</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed font-mono">
                Eng. Wilian Ramos<br />
                Sócio Administrador / {config.crea}<br />
                CREA Ativo & Regularizado perante Conselho Regional
              </p>
              <div className="text-[10px] text-slate-500 font-mono mt-1 pt-1.5 border-t border-slate-800">
                WRP CONSTRUTORA E ENGENHARIA LTDA<br />
                CNPJ: {config.cnpj}
              </div>
            </div>
          </div>
        </div>

        {/* Lower row */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-xs text-slate-600 font-mono">
            © {new Date().getFullYear()} WRP CONSTRUTORA E ENGENHARIA LTDA. Todos os direitos reservados.
          </p>

          <div className="flex gap-4">
            <a
              href={config.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Link"
              className="p-2.5 bg-slate-900 hover:bg-slate-850 hover:border-amber-600 border border-slate-800 rounded-none transition-colors text-slate-400 hover:text-white cursor-pointer"
            >
              <Instagram size={14} />
            </a>
            <button
              onClick={scrollUp}
              title="Voltar ao início"
              className="p-2.5 bg-slate-800 hover:bg-amber-600 border border-slate-700/60 rounded-none transition-colors text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowUp size={14} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
