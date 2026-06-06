import React, { useState, useEffect } from "react";
import { BookOpen, CheckCircle, ShieldCheck, Signature, ClipboardList, PenTool, Pencil, X, ShieldAlert } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "../lib/supabase";
import { AboutContent } from "../types";

const DEFAULT_ABOUT_CONTENT: AboutContent = {
  subtitle: "Desde 2020 • Compromisso Técnico",
  title: "Uma trajetória de valor, rigor estrutural e credenciamento CREA-MG.",
  paragraph1: "A WRP Construtora e Engenharia Ltda surgiu do desejo de consolidar mais de 15 anos de atuação dedicada ao canteiro de obras e projetos estruturais.",
  paragraph2: "Fundada em 2020 pelo empresário e sócio-administrador Wilian Ramos (CREA-MG 181791/D), a construtora nasceu do amadurecimento técnico de seu fundador. Após gerenciar com sucesso por mais de seis anos a administração de obras em outra renomada empresa do setor, Wilian Ramos identificou a oportunidade de implantar sua própria visão de engenharia consultiva e execução impecável.",
  paragraph3: "A WRP oferece agilidade e flexibilidade em todas as etapas de projeto e obra. Contamos com um corpo técnico experiente e de excelente reputação, fornecendo as melhores soluções técnicas desde a escavação, fundações e drenagens, até a compatibilização elétrica e hidráulica e finíssimo acabamento de residências unifamiliares e edifícios comerciais ou corporativos.",
  quote: "Nosso grande diferencial é dar vida aos sonhos tridimensionais de nossos clientes com pontualidade, agilidade e controle técnico obstinado pela excelência estrutural.",
  quoteAuthor: "— Wilian Ramos, Diretor e Responsável Técnico (CREA-MG 181791/D)"
};

interface AboutProps {
  adminUser?: any;
}

export default function About({ adminUser }: AboutProps) {
  const [content, setContent] = useState<AboutContent>(() => {
    const saved = localStorage.getItem("wrp_about_content");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_ABOUT_CONTENT;
  });

  const [loading, setLoading] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState<AboutContent>({ ...content });
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadAboutContent() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("about_content")
          .select("*")
          .eq("id", "company_history")
          .single();

        if (error) {
          throw error;
        }

        if (data) {
          const fetched: AboutContent = {
            subtitle: data.subtitle,
            title: data.title,
            paragraph1: data.paragraph1,
            paragraph2: data.paragraph2,
            paragraph3: data.paragraph3,
            quote: data.quote,
            quoteAuthor: data.quote_author || data.quoteAuthor
          };
          setContent(fetched);
          localStorage.setItem("wrp_about_content", JSON.stringify(fetched));
        }
      } catch (err) {
        console.warn("Sem conexão com tabela about_content do Supabase, usando dados locais:", err);
      } finally {
        setLoading(false);
      }
    }
    loadAboutContent();

    window.addEventListener("wrp_about_updated", loadAboutContent);
    return () => window.removeEventListener("wrp_about_updated", loadAboutContent);
  }, []);

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase
        .from("about_content")
        .upsert({
          id: "company_history",
          subtitle: editForm.subtitle,
          title: editForm.title,
          paragraph1: editForm.paragraph1,
          paragraph2: editForm.paragraph2,
          paragraph3: editForm.paragraph3,
          quote: editForm.quote,
          quote_author: editForm.quoteAuthor,
          updated_at: new Date().toISOString()
        });

      if (error) {
        throw error;
      }

      setContent(editForm);
      localStorage.setItem("wrp_about_content", JSON.stringify(editForm));
      setIsEditModalOpen(false);
    } catch (err: any) {
      console.error("Erro ao atualizar sobre no Supabase:", err);
      setContent(editForm);
      localStorage.setItem("wrp_about_content", JSON.stringify(editForm));
      
      let errorMsgText = err.message || "Erro desconhecido";
      if (err.message?.includes("relation") || err.message?.includes("not found")) {
        errorMsgText = "A tabela 'about_content' não foi localizada no seu banco do Supabase.\n\nSalvamos as alterações localmente para este navegador. Para persistir de forma definitiva para todos os clientes, execute o comando correspondente do schema.sql no SQL Editor do seu dashboard Supabase.";
      }
      setErrorMsg(errorMsgText);
    } finally {
      setSaving(false);
    }
  };

  const values = [
    {
      title: "Solidez Técnica",
      description: "Todos os projetos contam com responsabilidade técnica formal registrada (Arts) e obediência extrema às normas de segurança da ABNT.",
      icon: ShieldCheck
    },
    {
      title: "Planejamento Rígido",
      description: "Controle tecnológico rigoroso na mistura do concreto e cronogramas minuciosos divididos por marcos contratuais claros.",
      icon: ClipboardList
    },
    {
      title: "Qualidade de Ponta a Ponta",
      description: "Trabalhamos apenas com fornecedores homologados para garantir das fundações aos acabamentos mais luxuosos das fachadas.",
      icon: CheckCircle
    },
    {
      title: "Projetos de Engenharia Dedicada",
      description: "Elaboramos projetos arquitetônicos, elétricos, hidráulicos e estruturais totalmente compatibilizados em ambiente digital.",
      icon: PenTool
    }
  ];

  return (
    <section id="sobre" className="py-24 bg-[#F9FAFB] border-t border-slate-200 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Admin Section Control Banner */}
        {adminUser && (
          <div className="bg-slate-950 border border-amber-500/20 p-5 flex flex-col sm:flex-row gap-4 justify-between items-center text-left mb-12">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></span>
              <div>
                <p className="text-xs text-white font-bold font-sans uppercase tracking-widest font-mono">Painel de Administração (História & CREA)</p>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">Edite os textos institucionais da construtora de forma simples.</p>
              </div>
            </div>
            <button
              onClick={() => {
                setEditForm({ ...content });
                setErrorMsg(null);
                setIsEditModalOpen(true);
              }}
              className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 font-bold font-sans text-slate-950 px-4.5 py-2 text-[10px] uppercase tracking-wider select-none shrink-0 cursor-pointer"
            >
              <Pencil size={12} /> Editar Textos da História
            </button>
          </div>
        )}

        {/* Section Heading */}
        <div className="max-w-3xl mb-16 text-left">
          <p className="text-xs text-amber-600 font-mono tracking-[0.25em] uppercase font-bold">{content.subtitle}</p>
          <h2 className="text-3xl md:text-5xl font-serif text-slate-900 mt-4 leading-[1.2]">
            {content.title}
          </h2>
          <div className="w-16 h-[2px] bg-amber-600 mt-6" />
        </div>

        {/* Content Row: History Details & Visual Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* History details */}
          <div className="lg:col-span-7 space-y-6 text-slate-600 font-normal leading-relaxed text-sm text-left">
            <p className="text-base text-slate-900 font-medium">
              {content.paragraph1}
            </p>
            <p>
              {content.paragraph2}
            </p>
            <p>
              {content.paragraph3}
            </p>

            {/* Profile Quote */}
            <div className="mt-8 p-6 bg-white border border-slate-200 rounded-none shadow-sm flex items-start gap-4">
              <div className="rounded-none h-12 w-12 bg-slate-50 flex items-center justify-center flex-shrink-0 text-amber-600 border border-slate-200">
                <Signature size={24} />
              </div>
              <div className="text-left">
                <blockquote className="text-sm italic text-slate-600 font-serif leading-relaxed">
                  "{content.quote}"
                </blockquote>
                <cite className="block mt-3 text-xs not-italic font-bold text-slate-900 font-mono uppercase tracking-widest">
                  {content.quoteAuthor}
                </cite>
              </div>
            </div>
          </div>

          {/* Core Values grid & Credentials display */}
          <div className="lg:col-span-5 grid grid-cols-1 gap-6">
            {values.map((v, idx) => {
              const Icon = v.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-none border border-slate-200 shadow-xs hover:border-amber-600 transition-colors duration-300 text-left"
                >
                  <div className="flex items-start gap-4">
                    <div className="p-2 w-10 h-10 rounded-none bg-slate-50 text-slate-800 flex items-center justify-center flex-shrink-0 border border-slate-200">
                      <Icon size={20} className="text-amber-600" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-widest">{v.title}</h4>
                      <p className="text-xs text-slate-500 mt-2 leading-relaxed font-normal">{v.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Editor Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden max-w-2xl w-full flex flex-col my-8 text-left border border-slate-300"
            >
              <div className="bg-slate-950 px-6 py-5 text-white flex justify-between items-center relative border-b border-amber-500/20">
                <div>
                  <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-amber-500 font-bold block mb-1">
                    Painel Administrativo
                  </span>
                  <h3 className="text-base font-serif tracking-wide uppercase font-bold flex items-center gap-2">
                    <BookOpen size={14} className="text-amber-500" />
                    Editar Textos Institucionais
                  </h3>
                </div>
                <button
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setErrorMsg(null);
                  }}
                  className="text-slate-400 hover:text-white hover:bg-slate-900 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-800"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleEditSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                {errorMsg && (
                  <div className="bg-amber-50 border-l-4 border-amber-500 p-3.5 flex gap-3 text-amber-900 text-xs text-left">
                    <ShieldAlert size={18} className="flex-shrink-0 text-amber-500" />
                    <div>
                      <p className="font-bold">Aviso de Sincronização</p>
                      <p className="mt-0.5 leading-relaxed whitespace-pre-line">{errorMsg}</p>
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                    Subtítulo / Chamada Superior
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.subtitle}
                    onChange={(e) => setEditForm({ ...editForm, subtitle: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                    Título Principal
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.title}
                    onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-serif font-bold text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                    Parágrafo 1 (Destaque da Construtora)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={editForm.paragraph1}
                    onChange={(e) => setEditForm({ ...editForm, paragraph1: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                    Parágrafo 2 (Fundação e Detalhes de Sócio)
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editForm.paragraph2}
                    onChange={(e) => setEditForm({ ...editForm, paragraph2: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                    Parágrafo 3 (Capacidades e Escopo de Obras)
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={editForm.paragraph3}
                    onChange={(e) => setEditForm({ ...editForm, paragraph3: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Citação / Frase de Impacto
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={editForm.quote}
                      onChange={(e) => setEditForm({ ...editForm, quote: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 italic"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Autor da Citação e CREA Autorizado
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={editForm.quoteAuthor}
                      onChange={(e) => setEditForm({ ...editForm, quoteAuthor: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono font-bold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full bg-slate-900 hover:bg-slate-850 text-white text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-400 mt-2"
                >
                  {saving ? "Sincronizando..." : "Confirmar e Sincronizar Alterações"}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
