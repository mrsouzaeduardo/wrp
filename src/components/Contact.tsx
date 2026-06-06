import React, { useState, useEffect } from "react";
import { 
  Phone, Mail, MapPin, Calendar, Send, CheckCircle, 
  ArrowUpRight, Sliders, Sparkles, Home, Building, Hammer, HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { getSiteConfig } from "../utils/config";
import { supabase } from "../lib/supabase";

export default function Contact() {
  const [config, setConfig] = useState(getSiteConfig());

  useEffect(() => {
    const handleUpdate = () => {
      setConfig(getSiteConfig());
    };
    window.addEventListener("wrp_config_updated", handleUpdate);
    return () => window.removeEventListener("wrp_config_updated", handleUpdate);
  }, []);

  const [activeFormTab, setActiveFormTab] = useState<"estimator" | "message">("estimator");
  
  // Tab 1: Simple Message Form State
  const [msgForm, setMsgForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    mensagem: ""
  });

  // Tab 2: Interactive Estimator Form State
  const [estForm, setEstForm] = useState({
    nome: "",
    email: "",
    telefone: "",
    projectType: "residential", // 'residential' | 'commercial' | 'reforma'
    areaSize: 120, // default m²
    budgetRange: "standard", // 'economico' | 'standard' | 'alto-padrao'
    mensagem: ""
  });

  // Status handler states
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Lead feedback variables for Success Box & WhatsApp message
  const [submittedTargetName, setSubmittedTargetName] = useState("");
  const [submittedTargetPhone, setSubmittedTargetPhone] = useState("");
  const [submittedArea, setSubmittedArea] = useState(120);
  const [submittedValueText, setSubmittedValueText] = useState("");

  // Helper multipliers based on average Minas Gerais regional building costs
  const calculateEstimate = (area: number, range: string) => {
    let minPrice = 2400;
    let maxPrice = 2800;

    if (range === "economico") {
      minPrice = 1800;
      maxPrice = 2150;
    } else if (range === "alto-padrao") {
      minPrice = 3600;
      maxPrice = 4600;
    }

    const valMin = area * minPrice;
    const valMax = area * maxPrice;

    const formattedMin = valMin.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
    const formattedMax = valMax.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

    return {
      min: valMin,
      max: valMax,
      text: `${formattedMin} a ${formattedMax}`
    };
  };

  const getActiveEstimatedRangeText = () => {
    const computed = calculateEstimate(estForm.areaSize, estForm.budgetRange);
    return computed.text;
  };

  // Submit Handler 1: Standard message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgForm.nome || !msgForm.telefone) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      // 1. Back up data silently to Supabase lead_proposals table
      try {
        await supabase.from("lead_proposals").insert({
          name: msgForm.nome,
          phone: msgForm.telefone,
          email: msgForm.email || null,
          phone_formatted: msgForm.telefone,
          project_type: "contato_direto",
          estimated_area: null,
          budget_range: null,
          estimated_value: "Mensagem espontânea de contato",
          message: msgForm.mensagem || "Visualização direta",
          status: "novo"
        });
        // Dispatch event to refresh admin panels instantly in active browsers
        window.dispatchEvent(new Event("wrp_leads_updated"));
      } catch (dbErr) {
        console.warn("Falha ao persistir no Supabase, prosseguindo via SMTP corporativo:", dbErr);
      }

      // 2. Disparar e-mail via servidor SMTP local
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome: msgForm.nome,
          telefone: msgForm.telefone,
          email: msgForm.email,
          mensagem: msgForm.mensagem
        }),
      });

      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(responseData.error || responseData.details || "Erro ao processar envio no servidor SMTP.");
      }

      setSubmittedTargetName(msgForm.nome);
      setSubmittedTargetPhone(msgForm.telefone);
      setSubmittedArea(0);
      setSubmittedValueText("");
      setSubmitted(true);
      
      setMsgForm({ nome: "", email: "", telefone: "", mensagem: "" });
      
      setTimeout(() => {
        setSubmitted(false);
      }, 10000);
    } catch (err: any) {
      console.error("Erro ao processar contato:", err);
      setErrorMsg(err.message || "Erro de conexão ao enviar proposta.");
    } finally {
      setLoading(false);
    }
  };

  // Submit Handler 2: Interactive budget briefing
  const handleSendEstimator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estForm.nome || !estForm.telefone) return;

    setLoading(true);
    setErrorMsg(null);

    const calculatedValue = getActiveEstimatedRangeText();

    try {
      // 1. Persist securely into database table
      try {
        const { error: dbError } = await supabase.from("lead_proposals").insert({
          name: estForm.nome,
          phone: estForm.telefone,
          email: estForm.email || null,
          phone_formatted: estForm.telefone,
          project_type: estForm.projectType,
          estimated_area: estForm.areaSize,
          budget_range: estForm.budgetRange,
          estimated_value: calculatedValue,
          message: estForm.mensagem || "Preenchimento do estimador de obra",
          status: "novo"
        });
        
        if (dbError) throw dbError;
        // Notify back-office
        window.dispatchEvent(new Event("wrp_leads_updated"));
      } catch (dbErr) {
        console.warn("Banco de dados indisponível no momento, encaminhando exclusivamente via SMTP:", dbErr);
      }

      // 2. Notificar por e-mail técnico estruturado pelo backend
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome: estForm.nome,
          telefone: estForm.telefone,
          email: estForm.email,
          mensagem: estForm.mensagem,
          project_type: estForm.projectType,
          estimated_area: estForm.areaSize,
          budget_range: estForm.budgetRange,
          estimated_value: calculatedValue
        }),
      });

      const responseData = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(responseData.error || responseData.details || "SMTP transmit error.");
      }

      setSubmittedTargetName(estForm.nome);
      setSubmittedTargetPhone(estForm.telefone);
      setSubmittedArea(estForm.areaSize);
      setSubmittedValueText(calculatedValue);
      setSubmitted(true);

      // Clean form fields
      setEstForm({
        nome: "",
        email: "",
        telefone: "",
        projectType: estForm.projectType,
        areaSize: 120,
        budgetRange: "standard",
        mensagem: ""
      });

    } catch (err: any) {
      console.error("Erro no estimador:", err);
      setErrorMsg(err.message || "Erro no processamento da proposta.");
    } finally {
      setLoading(false);
    }
  };

  // Immediate Mobile WA forward trigger
  const handleWhatsAppRedirect = () => {
    const waNumber = config.phone || "553199181791"; // eng. Wilian target
    const getProjectLabel = (p: string) => {
      switch (p) {
        case "residential": return "Residencial Alto Padrão";
        case "commercial": return "Comercial & Edifícios";
        case "reforma": return "Reformas & Reforços Estruturais";
        default: return p;
      }
    };

    let intro = `Olá Engenheiro Wilian Ramos! Fiz uma simulação de orçamento técnico pelo site WRP Construtora.`;
    
    if (submittedArea > 0) {
      intro += `

📋 DADOS DO MEU BRIEFING:
• Lead: *${submittedTargetName}*
• WhatsApp: *${submittedTargetPhone}*
• Tipo de Obra: *${getProjectLabel(estForm.projectType)}*
• Área Simulada: *${submittedArea} m²*
• Padrão Selecionado: *${estForm.budgetRange === "economico" ? "Econômico" : estForm.budgetRange === "alto-padrao" ? "Luxo/Alto Padrão" : "Padrão Standard"}*
• Custo do Perfil CUB Previsto: *${submittedValueText}*

Gostaria de agendar uma reunião para elaborar o orçamento executivo definitivo de engenharia civil.`;
    } else {
      intro += `

📋 MEUS DADOS DE CONTATO:
• Nome: *${submittedTargetName}*
• Telefone: *${submittedTargetPhone}*

Desejo tirar dúvidas comerciais e agendar uma reunião técnica para meu projeto.`;
    }

    const payload = encodeURIComponent(intro);
    window.open(`https://wa.me/${waNumber}?text=${payload}`, "_blank");
  };

  return (
    <section id="contato" className="py-24 bg-white scroll-mt-20 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          
          {/* Column Left: Contact Details & Map */}
          <div className="lg:col-span-5 text-left flex flex-col justify-between">
            <div>
              <p className="text-xs text-amber-600 font-mono tracking-[0.25em] uppercase font-bold">Entre em Contato</p>
              <h2 className="text-3xl md:text-5xl font-serif text-slate-900 mt-4 leading-[1.2]">
                Pronto para iniciar seu projeto? <span className="italic text-slate-500 font-light">Fale com a gente</span>.
              </h2>
              <p className="text-sm text-slate-500 mt-4 leading-relaxed font-normal">
                Agende uma visita técnica ou planeje o desenvolvimento da sua obra em Santa Luzia, Lagoa Santa ou Belo Horizonte diretamente com a nossa diretoria.
              </p>
            </div>

            {/* Contacts Stack */}
            <div className="space-y-6 my-10">
              
              {/* WhatsApp Card */}
              <a
                href={`https://wa.me/${config.phone}?text=${encodeURIComponent(config.whatsappMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-4 p-5 rounded-none border border-slate-200 hover:border-slate-450 bg-slate-50/50 hover:bg-slate-50/80 transition-all duration-300"
              >
                <div className="p-3 rounded-none bg-slate-900 text-amber-500 group-hover:bg-amber-600 group-hover:text-white transition-colors flex-shrink-0">
                  <Phone size={18} />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-mono uppercase tracking-widest block font-bold">Telefone & WhatsApp</span>
                  <strong className="text-base text-slate-900 mt-1 block font-sans group-hover:text-amber-600 transition-colors">{config.phoneFormatted}</strong>
                  <span className="text-[10px] text-amber-600 inline-flex items-center gap-1 mt-1 font-mono uppercase tracking-widest font-bold">Abrir chat rápido <ArrowUpRight size={10} /></span>
                </div>
              </a>

              {/* Email Card */}
              <a
                href={`mailto:${config.email}?subject=Solicitação de Contato / Orçamento WRP`}
                className="group flex items-start gap-4 p-4 rounded-none border border-slate-200 hover:border-slate-450 bg-slate-50/50 hover:bg-slate-50/80 transition-all duration-300"
              >
                <div className="p-3 rounded-none bg-slate-900 text-amber-500 group-hover:bg-amber-600 group-hover:text-white transition-colors flex-shrink-0">
                  <Mail size={18} />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-mono uppercase tracking-widest block font-bold">Email Institucional</span>
                  <strong className="text-base text-slate-900 mt-1 block font-sans group-hover:text-amber-600 transition-colors">{config.email}</strong>
                  <span className="text-xs text-slate-500 block mt-1 font-normal">Retorno técnico em até 24h úteis</span>
                </div>
              </a>

              {/* Office Address Map Card */}
              <a
                href="https://www.google.com/maps/search/?api=1&query=Rua+S%C3%A3o+Dami%C3%A3o+n%C3%BAm+307,+S%C3%A3o+Cosme+de+Cima,+Santa+Luzia+-+MG,+33130-210,+Brasil"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-start gap-4 p-5 rounded-none border border-slate-200 hover:border-slate-450 bg-slate-50/50 hover:bg-slate-50/80 transition-all duration-300"
              >
                <div className="p-3 rounded-none bg-slate-900 text-amber-500 group-hover:bg-amber-600 group-hover:text-white transition-colors flex-shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 font-mono uppercase tracking-widest block font-bold">Escritório Central</span>
                  <strong className="text-sm text-slate-900 mt-1.5 block font-sans leading-relaxed font-normal group-hover:text-amber-600 transition-colors">
                    Rua São Damião nº 307, Bairro São Cosme de Cima<br />
                    Santa Luzia - MG, CEP 33130-210, Brasil
                  </strong>
                  <span className="text-[10px] text-slate-550 inline-flex items-center gap-1 mt-1 font-mono uppercase tracking-widest font-bold">Visualizar no Maps <ArrowUpRight size={10} /></span>
                </div>
              </a>

              <div className="flex items-center gap-3.5 px-1 text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                <Calendar size={13} className="text-amber-600" />
                <span>Seg a Sex: 08:00h às 18:00h | Sáb: 08:00h às 12:00h</span>
              </div>

              {/* Embeddable Safe Iframe Map */}
              <div className="border border-slate-200 p-1.5 bg-white rounded-none shadow-xs mt-6 overflow-hidden relative">
                <iframe
                  title="Mapa de localização WRP Construtora"
                  src="https://maps.google.com/maps?q=Rua%20S%C3%A3o%20Dami%C3%A3o%20307,%20Bairro%20S%C3%A3o%20Cosme%20de%20Cima,%20Santa%20Luzia%20-%20MG,%20CEP%2033130-210&t=&z=15&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="210"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="filter grayscale hover:grayscale-0 transition-all duration-500 rounded-none w-full object-cover"
                ></iframe>
              </div>
            </div>
          </div>

          {/* Column Right: Dynamic Lead Center & Estimator Suite */}
          <div id="central-negocios" className="lg:col-span-7 bg-slate-50/50 border border-slate-200 p-8 rounded-none flex flex-col justify-between relative overflow-hidden">
            
            {/* Top Bar Switch Tabs */}
            <div className="mb-6">
              <div className="flex bg-slate-200/60 p-1 rounded-none border border-slate-300">
                <button
                  type="button"
                  onClick={() => { setActiveFormTab("estimator"); setSubmitted(false); setErrorMsg(null); }}
                  className={`flex-1 py-3 text-[9px] font-bold uppercase tracking-widest transition-all text-center cursor-pointer flex items-center justify-center gap-2 ${
                    activeFormTab === "estimator"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Sliders size={12} className={activeFormTab === "estimator" ? "text-amber-500" : "text-slate-400"} />
                  Simulador de Orçamento
                </button>
                <button
                  type="button"
                  onClick={() => { setActiveFormTab("message"); setSubmitted(false); setErrorMsg(null); }}
                  className={`flex-1 py-3 text-[9px] font-bold uppercase tracking-widest transition-all text-center cursor-pointer flex items-center justify-center gap-2 ${
                    activeFormTab === "message"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Mail size={12} className={activeFormTab === "message" ? "text-amber-500" : "text-slate-400"} />
                  Mensagem Rápida
                </button>
              </div>
            </div>

            {/* Dynamic Success Screens */}
            <AnimatePresence>
              {submitted && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute inset-0 bg-slate-50 flex flex-col items-center justify-center text-center z-30 p-8 rounded-none border-t-[4px] border-amber-500"
                  style={{ borderTopWidth: "4px" }}
                >
                  <div className="h-16 w-16 rounded-none bg-amber-50 text-amber-600 flex items-center justify-center mb-6 border border-amber-200">
                    <CheckCircle size={32} />
                  </div>
                  
                  <h4 className="text-xl font-bold text-slate-900 font-sans tracking-tight">
                    {submittedArea > 0 ? "Briefing de Engenharia Registrado!" : "Solicitação Recebida com Sucesso!"}
                  </h4>
                  
                  {submittedArea > 0 ? (
                    <div className="my-5 p-4 bg-slate-100 border border-slate-200 text-left font-sans text-xs space-y-2 max-w-md">
                      <p className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-500">Resumo Gerado pelo Sistema:</p>
                      <p className="text-slate-900"><strong className="text-slate-650">Cliente:</strong> {submittedTargetName}</p>
                      <p className="text-slate-900"><strong className="text-slate-650">Área Pretendida:</strong> {submittedArea} m²</p>
                      <p className="text-slate-900"><strong className="text-slate-650">Investimento Previsto:</strong> <span className="text-amber-600 font-bold">{submittedValueText}</span></p>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 max-w-sm mt-3 leading-relaxed">
                      Olá <strong>{submittedTargetName}</strong>, sua mensagem espontânea foi transmitida para nossa linha de triagem técnica. Logo daremos o retorno comercial correspondente.
                    </p>
                  )}

                  <p className="text-[11px] text-slate-500 max-w-sm mb-6 leading-relaxed">
                    Nossa equipe já recebeu estes dados via e-mail e banco de dados. <strong>Para um retorno técnico instantâneo imediato diretamente com o Engenheiro Wilian Ramos</strong>, ative o canal de WhatsApp abaixo:
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                    <button
                      type="button"
                      onClick={handleWhatsAppRedirect}
                      className="flex-1 inline-flex items-center justify-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold tracking-widest uppercase py-3.5 rounded-none cursor-pointer font-sans transition-all"
                    >
                      <span>⚡ WhatsApp Direto do Engenheiro</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="py-3.5 px-6 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold tracking-widest uppercase rounded-none cursor-pointer font-mono transition-all"
                    >
                      Novo Envio
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* TAB CONTENT A: DYNAMIC ESTIMATOR AND BRIEFING WORKBOOK */}
            {activeFormTab === "estimator" && (
              <div className="flex-grow flex flex-col justify-between text-left">
                <div>
                  <h3 className="text-xl font-serif font-bold text-slate-900 border-b border-slate-200 pb-3 block">
                    Estimar Investimento Preliminar
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Nosso algoritmo adota indicadores históricos baseados em projetos residenciais de alto padrão, reforços e edifícios em Minas Gerais. Preencha o briefing técnico para calcular.
                  </p>
                </div>

                <form onSubmit={handleSendEstimator} className="space-y-5 mt-6">
                  
                  {/* Step 1: Select Project Category Theme */}
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2 font-bold">1. Tipo de Obra / Serviço Técnico</label>
                    <div className="grid grid-cols-3 gap-2.5">
                      {[
                        { id: "residential", label: "Residencial", desc: "Casas & Loteamentos", icon: Home },
                        { id: "commercial", label: "Corporativo", desc: "Comércio, Clínicas, Edifícios", icon: Building },
                        { id: "reforma", label: "Reforma", desc: "Reforços & Recuperação", icon: Hammer }
                      ].map((item) => {
                        const Icon = item.icon;
                        const isSel = estForm.projectType === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setEstForm({ ...estForm, projectType: item.id })}
                            className={`p-3 border text-left cursor-pointer transition-all duration-200 flex flex-col justify-between h-[82px] rounded-none ${
                              isSel 
                                ? "bg-slate-900 text-white border-slate-900" 
                                : "bg-white border-slate-200 text-slate-800 hover:border-slate-400"
                            }`}
                          >
                            <Icon size={16} className={isSel ? "text-amber-500" : "text-slate-400"} />
                            <div>
                              <strong className="text-xs block font-sans tracking-tight">{item.label}</strong>
                              <span className={`text-[8px] leading-tight block ${isSel ? "text-slate-300" : "text-slate-400"}`}>{item.desc}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Slider for Construction Area (m²) + Sync manual input */}
                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block font-bold">2. Área Total de Intervenção (m²)</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="10"
                          max="2000"
                          required
                          value={estForm.areaSize}
                          onChange={(e) => {
                            const val = Math.max(10, Math.min(2000, Number(e.target.value) || 120));
                            setEstForm({ ...estForm, areaSize: val });
                          }}
                          className="w-16 bg-white border border-slate-300 text-slate-900 text-center font-mono font-bold text-xs py-1 px-1.5 focus:outline-none focus:border-amber-600 rounded-none h-7"
                        />
                        <span className="text-xs font-mono text-slate-400 font-bold">m²</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <input
                        type="range"
                        min="20"
                        max="800"
                        step="5"
                        value={estForm.areaSize <= 800 ? estForm.areaSize : 800}
                        onChange={(e) => setEstForm({ ...estForm, areaSize: Number(e.target.value) })}
                        className="flex-1 accent-slate-900 bg-slate-205 h-1.5 cursor-pointer"
                      />
                      <div className="text-[10px] font-mono text-slate-400 bg-slate-200/50 px-2 py-0.5 font-bold uppercase rounded-none">
                        {estForm.areaSize <= 100 ? "Compacto" : estForm.areaSize <= 250 ? "Médio Porte" : estForm.areaSize <= 500 ? "Grande Porte" : "Porte Especial"}
                      </div>
                    </div>
                  </div>

                  {/* Step 3: Finish preset categories selection */}
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2 font-bold">3. Padrão de Acabamentos e Revestimentos</label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        { id: "economico", label: "Econômico", price: "R$ 1.800/m²", desc: "Básico Normativo" },
                        { id: "standard", label: "Standard", price: "R$ 2.400/m²", desc: "Intermediário WRP" },
                        { id: "alto-padrao", label: "Alto Padrão", price: "R$ 3.600/m²", desc: "Fino Acabamento" }
                      ].map((preset) => {
                        const isSel = estForm.budgetRange === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setEstForm({ ...estForm, budgetRange: preset.id })}
                            className={`p-2.5 border text-left cursor-pointer transition-all rounded-none ${
                              isSel 
                                ? "bg-slate-900 border-slate-900 text-white" 
                                : "bg-white border-slate-200 text-slate-800 hover:border-slate-350"
                            }`}
                          >
                            <span className="text-xs font-bold block">{preset.label}</span>
                            <span className={`text-[9px] font-mono block mt-1 ${isSel ? "text-amber-500 font-bold" : "text-amber-600 font-medium"}`}>{preset.price}</span>
                            <span className={`text-[8px] block ${isSel ? "text-slate-400" : "text-slate-400"}`}>{preset.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Calculated Box Layout */}
                  <div className="bg-slate-900 text-white p-5 border-l-4 border-l-amber-500 relative rounded-none flex flex-col md:flex-row items-center justify-between gap-4 select-none">
                    <div className="text-left">
                      <p className="text-[8px] font-mono uppercase tracking-[0.2em] text-slate-400 font-bold inline-flex items-center gap-1">
                        <Sparkles size={8} className="text-amber-500" /> Estimativa de Vendas CUB/MG Prevista
                      </p>
                      <h4 className="text-lg md:text-xl font-mono text-amber-500 font-black mt-1">
                        {getActiveEstimatedRangeText()}
                      </h4>
                      <p className="text-[9px] text-slate-400 leading-normal mt-1 font-sans">
                        Este cálculo estima materiais e mão-de-obra global para os padrões selecionados. Valores reais dependem de sondagem do solo, topografia e volumetria arquitetônica.
                      </p>
                    </div>
                    <div className="bg-slate-800 p-2 font-mono text-[10px] uppercase text-slate-300 font-bold border border-slate-700 whitespace-nowrap hidden md:block">
                      {estForm.areaSize} m² Planejados
                    </div>
                  </div>

                  {/* Contact Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5 font-bold">Seu Nome com Sobrenome *</label>
                      <input
                        type="text"
                        required
                        value={estForm.nome}
                        onChange={(e) => setEstForm({ ...estForm, nome: e.target.value })}
                        placeholder="Ex: Carlos Heitor Marques"
                        className="w-full bg-white border border-slate-200 rounded-none px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5 font-bold">Celular / WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={estForm.telefone}
                        onChange={(e) => setEstForm({ ...estForm, telefone: e.target.value })}
                        placeholder="Ex: (31) 98765-4321"
                        className="w-full bg-white border border-slate-200 rounded-none px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5 font-bold">Endereço de E-mail (Opcional)</label>
                      <input
                        type="email"
                        value={estForm.email}
                        onChange={(e) => setEstForm({ ...estForm, email: e.target.value })}
                        placeholder="Ex: carlos.marques@empresa.com"
                        className="w-full bg-white border border-slate-200 rounded-none px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5 font-bold">Observações do Terreno, Topologia ou Prazos (Opcional)</label>
                      <textarea
                        value={estForm.mensagem}
                        onChange={(e) => setEstForm({ ...estForm, mensagem: e.target.value })}
                        placeholder="Ex: Possuo loteamento plano com 360m² no condomínio Estâncias de Lagoa Santa. Preciso iniciar a terraplanagem..."
                        className="w-full h-16 bg-white border border-slate-200 rounded-none px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-600 resize-none font-sans"
                      />
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-rose-50 border-l-4 border-l-rose-500 text-rose-900 text-xs">
                      <p className="font-bold font-mono text-[9px] uppercase tracking-wider text-rose-700">Erro:</p>
                      <p className="mt-0.5 font-normal">{errorMsg}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full inline-flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold tracking-widest uppercase py-4 rounded-none transition-all duration-300 transform active:scale-[0.98] ${loading ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span>{loading ? "Registrando Proposta..." : "Registrar Estimativa & Gerar Briefing"}</span>
                    {loading ? (
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Send size={12} className="text-amber-500" />
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* TAB CONTENT B: SHORT STANDARD MESSAGE FORM */}
            {activeFormTab === "message" && (
              <div className="flex-grow flex flex-col justify-between text-left">
                <div>
                  <h3 className="text-xl font-serif font-bold text-slate-900 border-b border-slate-200 pb-3 block">
                    Solicitação de Atendimento Rápido
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                    Envie uma mensagem direta para tratar de outros assuntos como faturamento, chamados técnicos, propostas comerciais ou dúvidas pontuais.
                  </p>
                </div>

                <form onSubmit={handleSendMessage} className="space-y-5 mt-6 flex-grow">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2 font-bold">Seu Nome *</label>
                      <input
                        type="text"
                        required
                        value={msgForm.nome}
                        onChange={(e) => setMsgForm({ ...msgForm, nome: e.target.value })}
                        placeholder="Ex: João da Silva"
                        className="w-full bg-white border border-slate-200 rounded-none px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2 font-bold">Telefone Celular *</label>
                      <input
                        type="tel"
                        required
                        value={msgForm.telefone}
                        onChange={(e) => setMsgForm({ ...msgForm, telefone: e.target.value })}
                        placeholder="Ex: (31) 99999-9999"
                        className="w-full bg-white border border-slate-200 rounded-none px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                      />
                    </div>
                  </div>

                  <div className="text-left">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2 font-bold">Seu Email (Opcional)</label>
                    <input
                      type="email"
                      value={msgForm.email}
                      onChange={(e) => setMsgForm({ ...msgForm, email: e.target.value })}
                      placeholder="Ex: joao@email.com"
                      className="w-full bg-white border border-slate-200 rounded-none px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-amber-600"
                    />
                  </div>

                  <div className="text-left">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5 font-bold">Mensagem ou Descrição do Assunto *</label>
                    <textarea
                      required
                      value={msgForm.mensagem}
                      onChange={(e) => setMsgForm({ ...msgForm, mensagem: e.target.value })}
                      placeholder="Olá! Possuo uma dúvida sobre as frentes de trabalho ou gostaria de solicitar uma cotação para fornecimento..."
                      className="w-full h-36 bg-white border border-slate-200 rounded-none px-4 py-3 text-xs text-slate-900 focus:outline-none focus:border-amber-600 resize-none font-sans"
                    />
                  </div>

                  {errorMsg && (
                    <div className="p-3 bg-rose-50 border border-rose-200 border-l-4 border-l-rose-500 text-rose-900 text-xs">
                      <p className="font-bold font-mono text-[9px] uppercase tracking-wider text-rose-700">Erro:</p>
                      <p className="mt-0.5 font-normal">{errorMsg}</p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className={`w-full inline-flex items-center justify-center gap-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold tracking-widest uppercase py-4 rounded-none transition-all duration-300 transform active:scale-[0.98] ${loading ? "opacity-75 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span>{loading ? "Enviando..." : "Enviar Mensagem ao Suporte"}</span>
                    {loading ? (
                      <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <Send size={12} className="text-amber-500" />
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>

        </div>
      </div>
    </section>
  );
}
