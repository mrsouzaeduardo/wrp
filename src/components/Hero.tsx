import React, { useState, useEffect } from "react";
import { ArrowDown, Layers, ShieldCheck, Award, ArrowUpRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "../lib/supabase";

interface HeroProps {
  onNavigate: (sectionId: string) => void;
}

const FALLBACK_ITEMS = [
  {
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200",
    title: "Residência Alphaville",
    description: "vãos livres monumentais & pilares esbeltos"
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200",
    title: "Residência Vale do Sol",
    description: "cobogó e pé-direito duplo de 6m"
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=1200",
    title: "Edifício Residencial Magnólias",
    description: "estrutura de concreto e laje maciça"
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200",
    title: "Clínica Médica Santa Cosme",
    description: "projeto luminotécnico e gases medicinais"
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=1200",
    title: "Retrofit Industrial",
    description: "cálculo de estacas raiz e fundações"
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200",
    title: "Ampliação Lagoa Santa",
    description: "deck gourmet suspenso e acabamentos finos"
  }
];

export default function Hero({ onNavigate }: HeroProps) {
  const [items, setItems] = useState(FALLBACK_ITEMS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Fallback guard to prevent: "Cannot read properties of undefined (reading 'imageUrl')"
  const currentItem = items[activeIndex] || items[0] || FALLBACK_ITEMS[0];

  useEffect(() => {
    if (activeIndex >= items.length) {
      setActiveIndex(0);
    }
  }, [items, activeIndex]);

  useEffect(() => {
    async function loadPortfolioData() {
      try {
        const { data, error } = await supabase
          .from("portfolio_items")
          .select("title, image_url, description");
        
        if (error) {
          throw error;
        }

        if (data && data.length > 0) {
          const mapped = data.map((it: any) => ({
            imageUrl: it.image_url || it.imageUrl || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200",
            title: it.title,
            description: it.description ? (it.description.length > 60 ? it.description.substring(0, 60) + "..." : it.description) : "controle tecnológico obstinado"
          }));
          setItems(mapped);
        }
      } catch (err) {
        console.warn("Sem conexão remota ou tabela vazia, aplicando portfólio fallback:", err);
      }
    }
    loadPortfolioData();
  }, []);

  useEffect(() => {
    if (isHovered || items.length <= 1) return;

    const interval = setInterval(() => {
      setActiveIndex((prevIndex) => {
        let nextIndex = prevIndex;
        // Escolhe um índice aleatório diferente do atual caso haja mais de 1 item
        if (items.length > 1) {
          while (nextIndex === prevIndex) {
            nextIndex = Math.floor(Math.random() * items.length);
          }
        }
        return nextIndex;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isHovered, items]);
  return (
    <section
      id="inicio"
      className="relative min-h-screen pt-32 pb-24 flex items-center bg-[#F9FAFB] text-[#111827] overflow-hidden"
    >
      {/* Background Architectural Grid Pattern */}
      <div className="absolute inset-0 opacity-15">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(15, 23, 42, 0.12) 1.2px, transparent 1.2px)`,
            backgroundSize: "32px 32px"
          }}
        />
        {/* Abstract structural draft lines */}
        <div className="absolute top-[25%] left-0 w-full h-[1px] bg-slate-200" />
        <div className="absolute top-[75%] left-0 w-full h-[1px] bg-slate-200" />
        <div className="absolute top-0 left-[20%] w-[1px] h-full bg-slate-200" />
        <div className="absolute top-0 left-[80%] w-[1px] h-full bg-slate-200" />
      </div>

      {/* Main hero contents */}
      <div className="relative max-w-7xl mx-auto px-6 w-full z-10 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
        
        {/* Left Side: Editorial Typography & Custom Amber Line */}
        <div className="lg:col-span-7 text-left flex flex-col justify-center">
          
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 mb-6"
          >
            <div className="h-[2px] w-12 bg-amber-600" />
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-amber-600">
              Engenharia de precisão & alto padrão
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif text-slate-900 tracking-tight leading-[1.1] mb-6"
          >
            Solidez que <br />
            <span className="italic text-slate-500 font-light">atravessa</span> gerações.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-slate-600 text-base md:text-lg max-w-xl font-normal leading-relaxed"
          >
            A <strong>WRP Construtora e Engenharia Ltda</strong> projeta e constrói o futuro com rigor técnico absoluto, estética impecável contemporânea e compromisso integral com a sua segurança no estado de Minas Gerais.
          </motion.p>

          {/* Luxury rounded-none slate button blocks */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-10 flex flex-wrap gap-4 items-center"
          >
            <button
              onClick={() => onNavigate("contato")}
              className="px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs tracking-widest uppercase rounded-none transition-all duration-300 transform active:scale-95 flex items-center gap-2.5 cursor-pointer shadow-md"
            >
              Solicitar Orçamento
              <ArrowUpRight size={14} className="text-amber-500" />
            </button>
            <button
              onClick={() => onNavigate("portfolio")}
              className="px-8 py-4 bg-white border border-slate-300 hover:border-slate-900 text-slate-900 hover:bg-slate-50 font-bold text-xs tracking-widest uppercase rounded-none transition-all duration-300 cursor-pointer"
            >
              Explorar Portfólio
            </button>
          </motion.div>

          {/* Minimalist Trust Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="mt-12 pt-8 border-t border-slate-200 grid grid-cols-2 md:grid-cols-3 gap-6 text-slate-900"
          >
            <div>
              <dt className="text-2xl md:text-3xl font-serif text-slate-900 leading-none">15+</dt>
              <dd className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest font-mono">Anos de experiência</dd>
            </div>

            <div>
              <dt className="text-2xl md:text-3xl font-serif text-slate-900 leading-none">CREA-MG</dt>
              <dd className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest font-mono">Responsável Técnico</dd>
            </div>

            <div className="hidden md:block">
              <dt className="text-2xl md:text-3xl font-serif text-slate-900 leading-none">100%</dt>
              <dd className="text-[10px] text-slate-500 mt-1 uppercase font-bold tracking-widest font-mono">Obras Concluídas</dd>
            </div>
          </motion.div>
        </div>

        {/* Right Side: High-contrast premium architectural and technical construction showcase */}
        <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-full max-w-[440px] bg-white border border-slate-205 p-4 shadow-[0_20px_50px_rgba(15,23,42,0.08)] flex flex-col relative group"
            style={{ border: "1px solid rgba(226, 232, 240, 1)" }}
          >
            {/* Subtle background ambient glow */}
            <div className="absolute -top-3 -right-3 w-32 h-32 bg-amber-500/5 -z-10 blur-2xl group-hover:bg-amber-500/10 transition-all duration-700" />

            {/* Technical Header details */}
            <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-100">
              <div className="text-left">
                <span className="text-[10px] font-mono text-amber-600 font-black block uppercase tracking-[0.15em]">WRP Construtora</span>
                <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider mt-0.5">Memorial Técnico nº 2026-MG</span>
              </div>
              <div className="text-right">
                <span className="text-[8px] font-mono text-slate-600 bg-slate-100 border border-slate-200 px-2 py-1 uppercase tracking-widest font-black">
                  Alto Padrão
                </span>
              </div>
            </div>

            {/* High-resolution premium modern luxury house highlighting civil engineering construction quality */}
            <div 
              className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50 border border-slate-200 cursor-pointer"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              <AnimatePresence mode="popLayout">
                <motion.img
                  key={currentItem.imageUrl}
                  src={currentItem.imageUrl}
                  alt={currentItem.title}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0.1, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.1, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                  className="absolute inset-0 w-full h-full object-cover transform select-none"
                />
              </AnimatePresence>

              {/* Verified badge */}
              <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm text-slate-900 text-[8px] font-mono font-black tracking-widest uppercase px-2.5 py-1 shadow-sm border border-slate-100 flex items-center gap-1.5 z-20 transition-colors">
                <span className={`h-1.5 w-1.5 rounded-full ${isHovered ? "bg-amber-500 animate-pulse" : "bg-emerald-500 animate-pulse"}`} />
                {isHovered ? "Giro Pausado" : "Obra Certificada"}
              </div>

              {/* Transparent dark overlay panel describing structural detail */}
              <div className="absolute bottom-3 left-3 bg-slate-900/90 text-white backdrop-blur-xs p-3 border-l-4 border-amber-600 text-left max-w-[85%] z-20">
                <p className="text-[8px] font-mono text-amber-500 uppercase tracking-widest font-black">Caso de Sucesso</p>
                <p className="text-xs font-bold text-white mt-0.5 tracking-wide font-sans line-clamp-1">{currentItem.title}</p>
              </div>
            </div>

            {/* Architectural & Structural Description Block */}
            <div className="mt-4 text-left">
              <h4 className="text-sm font-bold text-slate-900 font-sans tracking-tight line-clamp-1">
                {currentItem.title}
              </h4>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-normal min-h-[40px] line-clamp-2">
                {currentItem.description}
              </p>

              {/* Quality details layout */}
              <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-slate-100">
                <div className="bg-slate-50 p-2.5 border border-slate-200/60 flex flex-col justify-between">
                  <span className="text-[9px] font-mono text-slate-400 block uppercase font-bold tracking-wider">Responsabilidade</span>
                  <span className="text-[11px] font-sans font-black text-slate-700 mt-1 block">CREA-MG 181791/D</span>
                </div>
                <div className="bg-slate-50 p-2.5 border border-slate-200/60 flex flex-col justify-between">
                  <span className="text-[9px] font-mono text-slate-400 block uppercase font-bold tracking-wider">Controle Técnico</span>
                  <span className="text-[11px] font-sans font-black text-slate-700 mt-1 block">Normas ABNT NBR</span>
                </div>
              </div>

              {/* Bottom section matching the editorial style with smooth interactive action */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">
                  Minas Gerais, Brasil
                </span>
                <button
                  onClick={() => onNavigate("portfolio")}
                  className="text-xs text-slate-900 hover:text-amber-600 font-bold tracking-widest uppercase flex items-center gap-1 transition-colors cursor-pointer group/btn"
                >
                  Ver Portfólio
                  <ArrowUpRight size={12} className="text-amber-500 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </div>

          </motion.div>
        </div>

      </div>
    </section>
  );
}
