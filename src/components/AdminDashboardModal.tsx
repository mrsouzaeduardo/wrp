import React, { useState, useEffect } from "react";
import { 
  X, LayoutDashboard, Briefcase, Camera, FileText, Settings, 
  TrendingUp, Users, Shield, Plus, Edit2, Trash2, Save, 
  ExternalLink, Check, AlertCircle, Phone, Mail, Award, 
  Fingerprint, MapPin, ListPlus, Terminal, Sparkles, Upload,
  Tags
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "../lib/supabase";
import { getSiteConfig, saveSiteConfig, WRPConfig } from "../utils/config";
import ImageCropperModal from "./ImageCropperModal";

interface AdminDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminUser: any;
}

type TabType = "overview" | "history" | "portfolio" | "construction" | "settings" | "categories" | "leads";

export default function AdminDashboardModal({ isOpen, onClose, adminUser }: AdminDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [loading, setLoading] = useState(false);
  const [alertMsg, setAlertMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // States for stats
  const [stats, setStats] = useState({
    portfolioCount: 0,
    constructionCount: 0,
    activeCrea: true,
    dbLatency: "Conectado"
  });

  // Dynamic config state (WhatsApp, Email, Address, CREA, etc.)
  const [config, setConfig] = useState<WRPConfig>(getSiteConfig());

  // Institutional About management state
  const [aboutForm, setAboutForm] = useState({
    subtitle: "",
    title: "",
    paragraph1: "",
    paragraph2: "",
    paragraph3: "",
    quote: "",
    quoteAuthor: ""
  });

  // Portfolio list and active edit target
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [portfolioSearch, setPortfolioSearch] = useState("");
  const [isEditingPortfolio, setIsEditingPortfolio] = useState(false);
  const [editingPortfolioItem, setEditingPortfolioItem] = useState<any | null>(null);

  // Categories list and management state
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [newCategory, setNewCategory] = useState({ id: "", name: "" });
  const [editingCategory, setEditingCategory] = useState<{ id: string; name: string } | null>(null);

  // Construction photos list and active edit target
  const [constructionPhotos, setConstructionPhotos] = useState<any[]>([]);
  const [constructionSearch, setConstructionSearch] = useState("");
  const [isEditingConstruction, setIsEditingConstruction] = useState(false);
  const [editingConstructionItem, setEditingConstructionItem] = useState<any | null>(null);

  // Lead proposals management state
  const [leadProposals, setLeadProposals] = useState<any[]>([]);
  const [leadSearch, setLeadSearch] = useState("");
  const [leadFilterStatus, setLeadFilterStatus] = useState("all");
  const [leadFilterProject, setLeadFilterProject] = useState("all");

  // Image upload crops
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [fileToCrop, setFileToCrop] = useState<File | null>(null);
  const [cropTarget, setCropTarget] = useState<"portfolio" | "construction" | null>(null);
  const [cropAspect, setCropAspect] = useState<"4:3" | "16:9">("4:3");
  const [uploadProgress, setUploadProgress] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadAllSystemData();
      setConfig(getSiteConfig());
    }
  }, [isOpen]);

  const triggerAlert = (type: "success" | "error", text: string) => {
    setAlertMsg({ type, text });
    setTimeout(() => {
      setAlertMsg(null);
    }, 4500);
  };

  const loadAllSystemData = async () => {
    setLoading(true);
    try {
      // 1. Fetch statistics
      const { count: pCount, error: pErr } = await supabase
        .from("portfolio_items")
        .select("*", { count: "exact", head: true });

      const { count: cCount, error: cErr } = await supabase
        .from("construction_photos")
        .select("*", { count: "exact", head: true });

      // 2. Load Institutional About Text
      const { data: aboutData } = await supabase
        .from("about_content")
        .select("*")
        .eq("id", "company_history")
        .single();

      if (aboutData) {
        setAboutForm({
          subtitle: aboutData.subtitle || "",
          title: aboutData.title || "",
          paragraph1: aboutData.paragraph1 || "",
          paragraph2: aboutData.paragraph2 || "",
          paragraph3: aboutData.paragraph3 || "",
          quote: aboutData.quote || "",
          quoteAuthor: aboutData.quote_author || aboutData.quoteAuthor || ""
        });
      }

      // 3. Load Portfolios list
      const { data: pItems } = await supabase
        .from("portfolio_items")
        .select("*")
        .order("created_at", { ascending: false });

      if (pItems) setPortfolioItems(pItems);

      // 4. Load Construction notes
      const { data: cItems } = await supabase
        .from("construction_photos")
        .select("*")
        .order("created_at", { ascending: false });

      if (cItems) setConstructionPhotos(cItems);

      // 5. Load Lead proposals list
      try {
        const { data: leadData } = await supabase
          .from("lead_proposals")
          .select("*")
          .order("created_at", { ascending: false });
        if (leadData) {
          setLeadProposals(leadData);
        } else {
          setLeadProposals([]);
        }
      } catch (leadErr) {
        console.warn("Sem conexão com tabela lead_proposals ou tabela incompleta.", leadErr);
        setLeadProposals([]);
      }

      // 6. Load Categories list
      try {
        const { data: catData } = await supabase
          .from("portfolio_categories")
          .select("*")
          .order("created_at", { ascending: true });
        
        if (catData && catData.length > 0) {
          setCategories(catData.map((cat: any) => ({ id: cat.id, name: cat.name })));
        } else {
          setCategories([
            { id: "residential", name: "Residencial Alto Padrão" },
            { id: "commercial", name: "Comercial & Edifícios" },
            { id: "reforma", name: "Reformas & Reforço" }
          ]);
        }
      } catch (catErr) {
        console.warn("Sem conexão com tabela portfolio_categories, utilizando padrão.", catErr);
        setCategories([
          { id: "residential", name: "Residencial Alto Padrão" },
          { id: "commercial", name: "Comercial & Edifícios" },
          { id: "reforma", name: "Reformas & Reforço" }
        ]);
      }

      setStats({
        portfolioCount: pCount || pItems?.length || 0,
        constructionCount: cCount || cItems?.length || 0,
        activeCrea: true,
        dbLatency: "Excelente (Supabase)"
      });
    } catch (e: any) {
      console.error("Erro geral no carregamento do admin:", e);
      triggerAlert("error", "Erro ao sincronizar com banco de dados remoto.");
    } finally {
      setLoading(false);
    }
  };

  // Helper: Supabase Image Upload
  const uploadImageToSupabase = async (file: File): Promise<string> => {
    const fileName = `img_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.jpg`;
    const subFolder = "IMG_DASHBOARD";
    const filePath = `${subFolder}/${fileName}`;
    const targetBucket = "IMG";

    const { data, error } = await supabase.storage.from(targetBucket).upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
    });

    if (error) {
      throw error;
    }

    const { data: urlData } = supabase.storage.from(targetBucket).getPublicUrl(filePath);
    return urlData?.publicUrl || "";
  };

  // Save Config to config utility
  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      saveSiteConfig(config);
      triggerAlert("success", "Dados de contato e CREA atualizados no ecossistema.");
    } catch (err) {
      triggerAlert("error", "Erro ao persistir configurações.");
    }
  };

  // Save Institutional About
  const handleSaveAbout = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase
        .from("about_content")
        .upsert({
          id: "company_history",
          subtitle: aboutForm.subtitle,
          title: aboutForm.title,
          paragraph1: aboutForm.paragraph1,
          paragraph2: aboutForm.paragraph2,
          paragraph3: aboutForm.paragraph3,
          quote: aboutForm.quote,
          quote_author: aboutForm.quoteAuthor,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      triggerAlert("success", "História e dados institucionais guardados com êxito!");
      
      // Update local storage representation
      localStorage.setItem("wrp_about_content", JSON.stringify(aboutForm));
      window.dispatchEvent(new Event("wrp_about_updated"));
    } catch (err: any) {
      triggerAlert("error", `Erro ao salvar história: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Portfolio Management - Edit/Add triggers
  const startAddPortfolio = () => {
    setEditingPortfolioItem({
      title: "",
      category: "residential",
      location: "",
      area: "",
      imageUrl: "",
      description: "",
      highlights: ""
    });
    setIsEditingPortfolio(true);
  };

  const startEditPortfolio = (item: any) => {
    setEditingPortfolioItem({
      id: item.id,
      title: item.title,
      category: item.category,
      location: item.location,
      area: item.area,
      imageUrl: item.image_url || item.imageUrl,
      description: item.description,
      highlights: Array.isArray(item.highlights) ? item.highlights.join(", ") : ""
    });
    setIsEditingPortfolio(true);
  };

  const handleSavePortfolioItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPortfolioItem.title || !editingPortfolioItem.location) {
      triggerAlert("error", "Insira os dados obrigatórios.");
      return;
    }

    setLoading(true);
    try {
      const hArray = editingPortfolioItem.highlights
        ? editingPortfolioItem.highlights.split(",").map((t: string) => t.trim()).filter(Boolean)
        : [];

      const dbPayload = {
        title: editingPortfolioItem.title,
        category: editingPortfolioItem.category,
        location: editingPortfolioItem.location,
        area: editingPortfolioItem.area,
        image_url: editingPortfolioItem.imageUrl || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200",
        description: editingPortfolioItem.description,
        highlights: hArray
      };

      if (editingPortfolioItem.id) {
        // Edit Mode
        const { error } = await supabase
          .from("portfolio_items")
          .update(dbPayload)
          .eq("id", editingPortfolioItem.id);

        if (error) throw error;
        triggerAlert("success", "Caso de sucesso atualizado!");
      } else {
        // Add Mode
        const { error } = await supabase
          .from("portfolio_items")
          .insert([dbPayload]);

        if (error) throw error;
        triggerAlert("success", "Novo caso de sucesso inserido!");
      }

      setIsEditingPortfolio(false);
      setEditingPortfolioItem(null);
      loadAllSystemData();
      window.dispatchEvent(new Event("wrp_portfolio_updated"));
    } catch (err: any) {
      triggerAlert("error", `Erro: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePortfolioItem = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir permanentemente este projeto de portfólio?")) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from("portfolio_items")
        .delete()
        .eq("id", id);

      if (error) throw error;
      triggerAlert("success", "Projeto removido com sucesso!");
      loadAllSystemData();
      window.dispatchEvent(new Event("wrp_portfolio_updated"));
    } catch (err: any) {
      triggerAlert("error", `Erro ao excluir: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Construction Photos management
  const startAddConstruction = () => {
    setEditingConstructionItem({
      title: "",
      phase: "Estrutura",
      location: "",
      imageUrl: "",
      description: "",
      technicalDetails: ""
    });
    setIsEditingConstruction(true);
  };

  const startEditConstruction = (photo: any) => {
    setEditingConstructionItem({
      id: photo.id,
      title: photo.title,
      phase: photo.phase,
      location: photo.location,
      imageUrl: photo.image_url || photo.imageUrl,
      description: photo.description,
      technicalDetails: Array.isArray(photo.technical_details) ? photo.technical_details.join(", ") : ""
    });
    setIsEditingConstruction(true);
  };

  const handleSaveConstructionItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingConstructionItem.title || !editingConstructionItem.location) {
      triggerAlert("error", "Preencha o título e local.");
      return;
    }

    setLoading(true);
    try {
      const techArray = editingConstructionItem.technicalDetails
        ? editingConstructionItem.technicalDetails.split(",").map((s: string) => s.trim()).filter(Boolean)
        : [];

      const dbPayload = {
        title: editingConstructionItem.title,
        phase: editingConstructionItem.phase,
        location: editingConstructionItem.location,
        image_url: editingConstructionItem.imageUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1200",
        description: editingConstructionItem.description,
        technical_details: techArray
      };

      if (editingConstructionItem.id) {
        const { error } = await supabase
          .from("construction_photos")
          .update(dbPayload)
          .eq("id", editingConstructionItem.id);

        if (error) throw error;
        triggerAlert("success", "Foto técnica de canteiro atualizada!");
      } else {
        const { error } = await supabase
          .from("construction_photos")
          .insert([dbPayload]);

        if (error) throw error;
        triggerAlert("success", "Inserido com êxito!");
      }

      setIsEditingConstruction(false);
      setEditingConstructionItem(null);
      loadAllSystemData();
      window.dispatchEvent(new Event("wrp_construction_updated"));
    } catch (err: any) {
      triggerAlert("error", `Erro: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConstructionItem = async (id: string) => {
    if (!confirm("Excluir esta foto técnica de canteiro?")) return;
    setLoading(true);
    try {
      const { error } = await supabase
        .from("construction_photos")
        .delete()
        .eq("id", id);

      if (error) throw error;
      triggerAlert("success", "Registro removido com sucesso!");
      loadAllSystemData();
      window.dispatchEvent(new Event("wrp_construction_updated"));
    } catch (err: any) {
      triggerAlert("error", `Erro: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Photo Crop Trigger
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>, target: "portfolio" | "construction") => {
    if (e.target.files && e.target.files[0]) {
      setFileToCrop(e.target.files[0]);
      setCropTarget(target);
      setCropAspect(target === "portfolio" ? "4:3" : "16:9");
      setCropModalOpen(true);
    }
  };

  const handleCroppedFile = async (croppedFile: File) => {
    setUploadProgress(true);
    setCropModalOpen(false);
    try {
      const publicUrl = await uploadImageToSupabase(croppedFile);
      if (cropTarget === "portfolio") {
        setEditingPortfolioItem((prev: any) => ({ ...prev, imageUrl: publicUrl }));
      } else if (cropTarget === "construction") {
        setEditingConstructionItem((prev: any) => ({ ...prev, imageUrl: publicUrl }));
      }
      triggerAlert("success", "Imagem otimizada e carregada com êxito!");
    } catch (error) {
      triggerAlert("error", "Erro ao carregar arquivo de imagem.");
    } finally {
      setUploadProgress(false);
      setFileToCrop(null);
      setCropTarget(null);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const item = editingCategory || newCategory;
    if (!item.id || !item.name) {
      triggerAlert("error", "Preencha o ID (Slug) e o Nome da Categoria.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("portfolio_categories")
        .upsert({
          id: item.id.trim().toLowerCase(),
          name: item.name.trim()
        });

      if (error) throw error;

      triggerAlert("success", "Categoria de Atuação salva com sucesso!");
      setNewCategory({ id: "", name: "" });
      setEditingCategory(null);
      
      // Reload system categories and trigger event to notify Portfolios instantly
      await loadAllSystemData();
      window.dispatchEvent(new Event("wrp_categories_updated"));
    } catch (err: any) {
      triggerAlert("error", `Erro: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (["residential", "commercial", "reforma"].includes(id)) {
      triggerAlert("error", "Não é permitido excluir as categorias nativas fundamentais do sistema.");
      return;
    }
    
    if (!window.confirm("Aviso técnico: Remover esta categoria impedirá que as obras pertencentes a ela apareçam corretamente nos filtros até que sejam migradas. Deseja prosseguir com a exclusão definitiva?")) {
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from("portfolio_categories")
        .delete()
        .eq("id", id);

      if (error) throw error;

      triggerAlert("success", "Categoria excluída com sucesso.");
      
      // Reload system categories and trigger event
      await loadAllSystemData();
      window.dispatchEvent(new Event("wrp_categories_updated"));
    } catch (err: any) {
      triggerAlert("error", `Erro: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!window.confirm("Deseja realmente remover esta proposta/lead de orçamento definitivamente do banco de dados?")) {
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase
        .from("lead_proposals")
        .delete()
        .eq("id", id);
      if (error) throw error;
      triggerAlert("success", "Lead de orçamento removido com sucesso.");
      await loadAllSystemData();
    } catch (err: any) {
      triggerAlert("error", `Erro ao excluir lead: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLeadStatus = async (id: string, newStatus: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from("lead_proposals")
        .update({ status: newStatus })
        .eq("id", id);
      if (error) throw error;
      triggerAlert("success", `Status da proposta atualizado.`);
      await loadAllSystemData();
    } catch (err: any) {
      triggerAlert("error", `Erro ao atualizar status: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  // Filters search collections
  const filteredPortfolio = portfolioItems.filter(p => 
    p.title.toLowerCase().includes(portfolioSearch.toLowerCase()) || 
    p.location.toLowerCase().includes(portfolioSearch.toLowerCase())
  );

  const filteredConstruction = constructionPhotos.filter(c => 
    c.title.toLowerCase().includes(constructionSearch.toLowerCase()) || 
    c.location.toLowerCase().includes(constructionSearch.toLowerCase()) ||
    c.phase.toLowerCase().includes(constructionSearch.toLowerCase())
  );

  const filteredLeads = leadProposals.filter((lead) => {
    const sTerm = leadSearch.toLowerCase();
    const nameMatch = lead.name?.toLowerCase().includes(sTerm) || false;
    const phoneMatch = lead.phone?.toLowerCase().includes(sTerm) || false;
    const emailMatch = lead.email?.toLowerCase().includes(sTerm) || false;
    const messageMatch = lead.message?.toLowerCase().includes(sTerm) || false;
    
    const searchMatches = nameMatch || phoneMatch || emailMatch || messageMatch;

    const statusMatch = leadFilterStatus === "all" || lead.status === leadFilterStatus;
    const typeMatch = leadFilterProject === "all" || lead.project_type === leadFilterProject;

    return searchMatches && statusMatch && typeMatch;
  });

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs z-[1000] flex items-center justify-center p-0 md:p-6 text-left shrink-0">
      <div className="bg-white w-full h-full md:max-h-[90vh] md:max-w-6xl md:rounded-none shadow-2xl flex flex-col overflow-hidden border border-slate-200">
        
        {/* Top Header */}
        <div className="bg-slate-950 text-white px-6 py-4 flex justify-between items-center border-b border-amber-600">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-amber-600 to-amber-500 text-slate-950 rounded-none flex items-center justify-center">
              <Shield size={18} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-amber-500 font-extrabold bg-amber-500/10 px-1.5 py-0.5">
                  Escritório Técnico
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <h2 className="text-base font-serif uppercase tracking-wider font-extrabold text-white mt-1">
                Painel do Engenheiro & Gestão de Obras
              </h2>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-none cursor-pointer transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Global Notice Area */}
        <AnimatePresence>
          {alertMsg && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className={`px-6 py-3 font-sans text-xs flex items-center gap-2 font-bold ${
                alertMsg.type === "success" 
                  ? "bg-emerald-50 text-emerald-800 border-b border-emerald-150" 
                  : "bg-rose-50 text-rose-800 border-b border-rose-150"
              }`}
            >
              {alertMsg.type === "success" ? <Check size={14} /> : <AlertCircle size={14} />}
              <span>{alertMsg.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Columns */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Sidebar Navigation */}
          <div className="w-16 md:w-56 bg-slate-900 text-slate-400 border-r border-slate-800 flex flex-col justify-between flex-shrink-0">
            <div className="py-4 space-y-1">
              {[
                { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
                { id: "leads", label: "Propostas & Leads", icon: Users },
                { id: "portfolio", label: "Casos de Sucesso", icon: Briefcase },
                { id: "construction", label: "Diário de Obras", icon: Camera },
                { id: "categories", label: "Categorias", icon: Tags },
                { id: "history", label: "Quem Somos", icon: FileText },
                { id: "settings", label: "Configurações", icon: Settings }
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as TabType);
                      setIsEditingPortfolio(false);
                      setIsEditingConstruction(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 text-xs font-semibold tracking-wider font-sans uppercase text-left transition-all border-l-2 cursor-pointer ${
                      isSelected 
                        ? "bg-slate-800 text-amber-500 border-amber-500" 
                        : "border-transparent hover:bg-slate-850 hover:text-white"
                    }`}
                  >
                    <Icon size={16} className={isSelected ? "text-amber-500" : "text-slate-400"} />
                    <span className="hidden md:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Operator Signature */}
            <div className="p-4 border-t border-slate-800 text-[10px] font-mono text-slate-500 hidden md:block">
              <p>Operador Ativo:</p>
              <p className="text-slate-300 font-bold truncate mt-0.5">{adminUser?.email || "Wilian Ramos"}</p>
              <div className="mt-2.5 flex items-center gap-1.5 text-[9px] text-slate-400 bg-slate-950 px-2.5 py-1">
                <Terminal size={10} className="text-amber-500" />
                <span>Rápido e Otimizado</span>
              </div>
            </div>
          </div>

          {/* Tab Work Panel */}
          <div className="flex-1 bg-slate-50 overflow-y-auto p-4 md:p-8">
            {loading && !isEditingPortfolio && !isEditingConstruction && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-400 gap-2">
                <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent animate-spin rounded-full"></div>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest font-bold">Lendo banco de dados...</span>
              </div>
            )}

            {/* TAB OVERVIEW */}
            {activeTab === "overview" && !loading && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-serif text-slate-900 font-bold uppercase tracking-wide">
                    Olá, Eng. Wilian!
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Bem-vindo à central de administração da <strong className="text-slate-800 uppercase">WRP Construtora</strong>. Gerencie portfólio, atualize textos, imagens e visualize métricas em tempo real.
                  </p>
                </div>

                {/* Counter Metric Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">Mídia de Obras</p>
                      <h4 className="text-3xl font-sans font-black mt-1 text-slate-900">{stats.constructionCount}</h4>
                      <p className="text-[10px] text-emerald-600 font-bold mt-1.5">No canteiro ativo</p>
                    </div>
                    <div className="p-3 bg-amber-500/10 text-amber-600">
                      <Camera size={20} />
                    </div>
                  </div>

                  <div className="bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">Casos de Sucesso</p>
                      <h4 className="text-3xl font-sans font-black mt-1 text-slate-900">{stats.portfolioCount}</h4>
                      <p className="text-[10px] text-emerald-600 font-bold mt-1.5">Exibidos em destaque</p>
                    </div>
                    <div className="p-3 bg-amber-500/10 text-amber-600">
                      <Briefcase size={20} />
                    </div>
                  </div>

                  <div className="bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">Registro Técnico</p>
                      <h4 className="text-xs font-mono font-bold mt-2 pb-0.5 text-slate-900">{config.crea}</h4>
                      <span className="text-[10px] font-bold text-emerald-600 inline-flex items-center gap-1 mt-1.5 bg-emerald-50 px-1.5 py-0.5 uppercase tracking-wide">
                        <span className="h-1 w-1 bg-emerald-500 rounded-full inline-block animate-pulse"></span>
                        Regularizado
                      </span>
                    </div>
                    <div className="p-3 bg-amber-500/10 text-amber-600">
                      <Shield size={20} />
                    </div>
                  </div>

                  <div className="bg-white p-5 border border-slate-200 shadow-xs flex items-center justify-between">
                    <div>
                      <p className="text-[9px] font-mono font-bold uppercase text-slate-400 tracking-wider">Base de Dados</p>
                      <h4 className="text-xs font-bold mt-2 pb-0.5 text-slate-800">Supabase Online</h4>
                      <span className="text-[10px] font-bold text-emerald-600 inline-flex items-center gap-1 mt-1.5 bg-emerald-50 px-1.5 py-0.5 uppercase tracking-wide">
                        Estável
                      </span>
                    </div>
                    <div className="p-3 bg-amber-500/10 text-amber-600">
                      <Award size={20} />
                    </div>
                  </div>
                </div>

                {/* Quick actions box */}
                <div className="bg-slate-900 text-white p-6 border-l-4 border-amber-500 text-left relative overflow-hidden">
                  <div className="relative z-10">
                    <span className="text-[9px] font-mono tracking-widest text-amber-500 uppercase font-black block">Atalho de Gestão</span>
                    <h4 className="text-base font-serif uppercase tracking-wide font-bold mt-1">Carros de Sucesso do Portfólio Rotativo</h4>
                    <p className="text-xs text-slate-300 mt-2 leading-relaxed max-w-2xl">
                      Para manter a alta velocidade de carregamento dos celulares dos seus clientes finais, o nosso sistema de <strong>Corte e Compactação Inteligente</strong> reduzirá automaticamente as fotos que você enviar para um peso cerca de 10x menor, preservando a nitidez sem sobrecarregar o site.
                    </p>
                    <div className="flex flex-wrap gap-4 mt-5">
                      <button 
                        onClick={() => { setActiveTab("portfolio"); startAddPortfolio(); }}
                        className="bg-transparent hover:bg-white/10 text-white border border-white text-[10px] font-mono uppercase tracking-[0.15em] px-4 py-2 font-bold cursor-pointer transition-all"
                      >
                        + Adicionar Caso de Sucesso
                      </button>
                      <button 
                        onClick={() => { setActiveTab("construction"); startAddConstruction(); }}
                        className="bg-amber-600 hover:bg-amber-500 border border-amber-600 text-slate-950 text-[10px] font-mono uppercase tracking-[0.15em] px-4 py-2 font-black cursor-pointer transition-all"
                      >
                        + Postar Foto no Diário
                      </button>
                    </div>
                  </div>
                  <Sparkles className="absolute -right-8 -bottom-8 text-white/5 w-44 h-44 pointer-events-none" />
                </div>
              </div>
            )}

            {/* TAB PORTFOLIO MANAGEMENT */}
            {activeTab === "portfolio" && (
              <div className="space-y-6">
                {!isEditingPortfolio ? (
                  <>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="text-lg font-serif uppercase font-bold text-slate-900 tracking-wide">
                          Lista de Casos de Sucesso
                        </h3>
                        <p className="text-xs text-slate-500">Tabela de projetos e obras em destaque exibidos no portfólio principal.</p>
                      </div>
                      <button
                        onClick={startAddPortfolio}
                        className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-mono uppercase tracking-widest px-4 py-2.5 font-bold cursor-pointer transition-colors"
                      >
                        <Plus size={12} /> Novo Registro
                      </button>
                    </div>

                    {/* Search Panel */}
                    <div className="bg-white p-3 border border-slate-200">
                      <input 
                        type="search"
                        placeholder="Pesquisar projetos por título ou localização..."
                        value={portfolioSearch}
                        onChange={(e) => setPortfolioSearch(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 font-sans"
                      />
                    </div>

                    {/* Table View */}
                    <div className="bg-white border border-slate-200 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider text-[9px] border-b border-slate-900">
                            <th className="p-3">Foto</th>
                            <th className="p-3">Título do Projeto</th>
                            <th className="p-3">Categoria</th>
                            <th className="p-3">Localização</th>
                            <th className="p-3">Área (m²)</th>
                            <th className="p-3 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-sans">
                          {filteredPortfolio.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="p-8 text-center text-slate-400 font-normal">
                                Nenhum projeto encontrado.
                              </td>
                            </tr>
                          ) : (
                            filteredPortfolio.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-55/60 transition-colors">
                                <td className="p-3">
                                  <img 
                                    src={item.image_url || item.imageUrl} 
                                    alt={item.title} 
                                    className="w-12 h-9 object-cover border border-slate-200 flex-shrink-0"
                                  />
                                </td>
                                <td className="p-3 font-semibold text-slate-900">{item.title}</td>
                                <td className="p-3 font-mono">
                                  <span className="bg-slate-100 text-slate-700 px-2 py-0.5 uppercase text-[9px] font-bold">
                                    {categories.find(c => c.id === item.category)?.name || item.category}
                                  </span>
                                </td>
                                <td className="p-3 text-slate-500 max-w-[150px] truncate">{item.location}</td>
                                <td className="p-3 font-mono font-bold text-slate-850">{item.area}</td>
                                <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                  <button
                                    onClick={() => startEditPortfolio(item)}
                                    title="Editar Dados"
                                    className="p-1 px-2.5 bg-slate-900 text-amber-500 hover:bg-slate-800 transition-all font-mono text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    onClick={() => handleDeletePortfolioItem(item.id)}
                                    title="Excluir do banco"
                                    className="p-1 px-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-800 transition-all font-mono text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    Excluir
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  /* PORTFOLIO EDIT / ADD SUBFORM */
                  <form onSubmit={handleSavePortfolioItem} className="bg-white border border-slate-200 p-6 space-y-5">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[9px] font-mono tracking-widest text-amber-600 uppercase font-black">
                          {editingPortfolioItem.id ? "Alterar Registro" : "Cadastrar Novo"}
                        </span>
                        <h4 className="text-base font-serif font-bold text-slate-900 mt-0.5">
                          {editingPortfolioItem.id ? `Editando: ${editingPortfolioItem.title}` : "Novo Caso de Sucesso"}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setIsEditingPortfolio(false); setEditingPortfolioItem(null); }}
                        className="text-xs uppercase font-mono tracking-wider font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Voltar à Tabela
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Left: Metadata fields */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Título do Projeto *</label>
                          <input
                            type="text"
                            required
                            value={editingPortfolioItem.title}
                            onChange={(e) => setEditingPortfolioItem((p: any) => ({ ...p, title: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            placeholder="Ex: Residência Alphaville"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Categoria *</label>
                            <select
                              value={editingPortfolioItem.category}
                              onChange={(e) => setEditingPortfolioItem((p: any) => ({ ...p, category: e.target.value }))}
                              className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            >
                              {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Área da Obra</label>
                            <input
                              type="text"
                              value={editingPortfolioItem.area}
                              onChange={(e) => setEditingPortfolioItem((p: any) => ({ ...p, area: e.target.value }))}
                              className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                              placeholder="Ex: 420m²"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Localização *</label>
                          <input
                            type="text"
                            required
                            value={editingPortfolioItem.location}
                            onChange={(e) => setEditingPortfolioItem((p: any) => ({ ...p, location: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            placeholder="Ex: Condomínio Alphaville, Vespasiano - MG"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Descrição do Caso de Sucesso</label>
                          <textarea
                            rows={3}
                            value={editingPortfolioItem.description}
                            onChange={(e) => setEditingPortfolioItem((p: any) => ({ ...p, description: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            placeholder="Digite uma descrição detalhada da engenharia do projeto..."
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                            Destaques estruturais (separados por vírgula)
                          </label>
                          <input
                            type="text"
                            value={editingPortfolioItem.highlights}
                            onChange={(e) => setEditingPortfolioItem((p: any) => ({ ...p, highlights: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            placeholder="Ex: Concreto protendido, Laje nervurada, Pé-direito duplo"
                          />
                        </div>
                      </div>

                      {/* Right: Picture controls */}
                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Foto Principal (Proporção 4:3 Recomendada)</label>
                        
                        <div className="border border-slate-200 bg-slate-55 p-3 flex flex-col items-center justify-center min-h-[220px] relative">
                          {editingPortfolioItem.imageUrl ? (
                            <div className="w-full text-center">
                              <img 
                                src={editingPortfolioItem.imageUrl} 
                                alt="Fardo do caso" 
                                className="max-h-[180px] mx-auto object-contain border border-slate-300"
                              />
                              <p className="text-[9px] font-mono text-slate-400 mt-2 truncate max-w-full">{editingPortfolioItem.imageUrl}</p>
                            </div>
                          ) : (
                            <div className="text-center text-slate-400 space-y-1.5 p-6">
                              <Upload size={24} className="mx-auto text-slate-300" />
                              <p className="text-[10px] font-bold">Nenhuma foto selecionada</p>
                              <p className="text-[9px]">Prenda um arquivo para corte e compressão</p>
                            </div>
                          )}

                          {uploadProgress && (
                            <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center text-xs font-mono font-bold text-amber-600">
                              Processando imagem...
                            </div>
                          )}
                        </div>

                        {/* Interactive trigger input file */}
                        <div className="space-y-2">
                          <label className="inline-flex w-full items-center justify-center p-3 border border-slate-300 hover:border-amber-500 bg-white hover:bg-slate-50 cursor-pointer text-[10px] font-mono uppercase tracking-widest font-black transition-all">
                            <span><Upload size={14} className="inline mr-1" /> Selecionar e Cortar Otimizado</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handlePhotoSelect(e, "portfolio")}
                              className="hidden"
                            />
                          </label>
                          <p className="text-[8.5px] text-slate-500 leading-tight">
                            Clique acima para carregar do computador ou celular. O sistema irá abrir o editor de cortes em tela para que você retire as bordas indesejadas e comprima o arquivo em alta velocidade.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => { setIsEditingPortfolio(false); setEditingPortfolioItem(null); }}
                        className="px-4.5 py-2.5 text-[10px] uppercase font-mono tracking-wider font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-5 py-2.5 text-[10px] uppercase font-mono tracking-wider font-black text-white bg-slate-900 hover:bg-slate-800 cursor-pointer disabled:bg-slate-400"
                      >
                        {loading ? "Salvando..." : "Salvar no Portfólio"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB CONSTRUCTION DIARY PHOTOS */}
            {activeTab === "construction" && (
              <div className="space-y-6">
                {!isEditingConstruction ? (
                  <>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="text-lg font-serif uppercase font-bold text-slate-900 tracking-wide">
                          Fotos do Diário de Obras
                        </h3>
                        <p className="text-xs text-slate-500">Gestão das fotos técnicas tiradas in loco no canteiro de obras.</p>
                      </div>
                      <button
                        onClick={startAddConstruction}
                        className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-mono uppercase tracking-widest px-4 py-2.5 font-bold cursor-pointer transition-colors"
                      >
                        <Plus size={12} /> Postar no Diário
                      </button>
                    </div>

                    {/* Search Field */}
                    <div className="bg-white p-3 border border-slate-200">
                      <input 
                        type="search"
                        placeholder="Pesquisar por fase (Fundação, Estrutura, Acabamento) ou título..."
                        value={constructionSearch}
                        onChange={(e) => setConstructionSearch(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {/* Search results list */}
                    <div className="bg-white border border-slate-200 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-950 text-white font-mono uppercase tracking-wider text-[9px] border-b border-slate-900">
                            <th className="p-3">Obra</th>
                            <th className="p-3">Título / Descrição Curta</th>
                            <th className="p-3">Fase Teórica</th>
                            <th className="p-3">Localização</th>
                            <th className="p-3 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-sans">
                          {filteredConstruction.length === 0 ? (
                            <tr>
                              <td colSpan={5} className="p-8 text-center text-slate-400 font-normal">
                                Nenhuma foto técnica listada.
                              </td>
                            </tr>
                          ) : (
                            filteredConstruction.map((photo) => (
                              <tr key={photo.id} className="hover:bg-slate-55/60 transition-colors">
                                <td className="p-3">
                                  <img 
                                    src={photo.image_url || photo.imageUrl} 
                                    alt={photo.title} 
                                    className="w-12 h-9 object-cover border border-slate-200"
                                  />
                                </td>
                                <td className="p-3">
                                  <p className="font-semibold text-slate-900">{photo.title}</p>
                                  <p className="text-[10px] text-slate-400 max-w-[200px] truncate">{photo.description}</p>
                                </td>
                                <td className="p-3">
                                  <span className="font-mono text-[9px] font-bold px-2 py-0.5 uppercase bg-amber-500/10 text-amber-800">
                                    {photo.phase}
                                  </span>
                                </td>
                                <td className="p-3 text-slate-500 truncate max-w-[150px]">{photo.location}</td>
                                <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                                  <button
                                    onClick={() => startEditConstruction(photo)}
                                    className="p-1 px-2.5 bg-slate-900 text-amber-500 hover:bg-slate-800 transition-all font-mono text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    onClick={() => handleDeleteConstructionItem(photo.id)}
                                    className="p-1 px-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-800 transition-all font-mono text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    Remover
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  /* CONSTRUCTION SUBFORM */
                  <form onSubmit={handleSaveConstructionItem} className="bg-white border border-slate-200 p-6 space-y-5">
                    <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                      <div>
                        <span className="text-[9px] font-mono tracking-widest text-amber-600 uppercase font-black">
                          {editingConstructionItem.id ? "Modificar Registro Técnica" : "Postar no Canteiro"}
                        </span>
                        <h4 className="text-base font-serif font-bold text-slate-900 mt-0.5">
                          {editingConstructionItem.id ? `Editando: ${editingConstructionItem.title}` : "Novo Registro de Diário"}
                        </h4>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setIsEditingConstruction(false); setEditingConstructionItem(null); }}
                        className="text-xs uppercase font-mono tracking-wider font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Voltar à Tabela
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Left: Metadados */}
                      <div className="space-y-4">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Título Técnico da Foto *</label>
                          <input
                            type="text"
                            required
                            value={editingConstructionItem.title}
                            onChange={(e) => setEditingConstructionItem((p: any) => ({ ...p, title: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            placeholder="Ex: Concretagem Ativa de Laje Principal"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Fase da Construção *</label>
                            <select
                              value={editingConstructionItem.phase}
                              onChange={(e) => setEditingConstructionItem((p: any) => ({ ...p, phase: e.target.value }))}
                              className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            >
                              <option value="Fundação">Fundação</option>
                              <option value="Estrutura">Estrutura</option>
                              <option value="Alvenaria">Alvenaria</option>
                              <option value="Acabamento">Acabamento</option>
                              <option value="Entrega">Entrega</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Cidade / Obra *</label>
                            <input
                              type="text"
                              required
                              value={editingConstructionItem.location}
                              onChange={(e) => setEditingConstructionItem((p: any) => ({ ...p, location: e.target.value }))}
                              className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                              placeholder="Ex: Santa Luzia, MG - Residência Sol"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Log Descritivo e Detalhado</label>
                          <textarea
                            rows={3}
                            value={editingConstructionItem.description}
                            onChange={(e) => setEditingConstructionItem((p: any) => ({ ...p, description: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            placeholder="Explique os ensaios de fck, armaduras, sapatas, ou acompanhamentos estritos de qualidade realizados..."
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                            Normas Técnicas Associadas (separados por vírgula)
                          </label>
                          <input
                            type="text"
                            value={editingConstructionItem.technicalDetails}
                            onChange={(e) => setEditingConstructionItem((p: any) => ({ ...p, technicalDetails: e.target.value }))}
                            className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                            placeholder="Ex: Aço certificado ABNT, Slump test in loco, Fck=35Mpa"
                          />
                        </div>
                      </div>

                      {/* Right: Imagem */}
                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Imagem Técnica da Obra (16:9 widescreen recomendada)</label>
                        
                        <div className="border border-slate-200 bg-slate-55 p-3 flex flex-col items-center justify-center min-h-[220px] relative">
                          {editingConstructionItem.imageUrl ? (
                            <div className="w-full text-center">
                              <img 
                                src={editingConstructionItem.imageUrl} 
                                alt="Canteiro" 
                                className="max-h-[180px] mx-auto object-contain border border-slate-300"
                              />
                              <p className="text-[9px] font-mono text-slate-400 mt-2 truncate max-w-full">{editingConstructionItem.imageUrl}</p>
                            </div>
                          ) : (
                            <div className="text-center text-slate-400 space-y-1.5 p-6">
                              <Upload size={24} className="mx-auto text-slate-300" />
                              <p className="text-[10px] font-bold">Nenhuma foto selecionada</p>
                              <p className="text-[9px]">Prenda um arquivo de alta resolução</p>
                            </div>
                          )}

                          {uploadProgress && (
                            <div className="absolute inset-0 bg-white/70 backdrop-blur-xs flex items-center justify-center text-xs font-mono font-bold text-amber-600">
                              Otimizando e enviando...
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label className="inline-flex w-full items-center justify-center p-3 border border-slate-300 hover:border-amber-500 bg-white hover:bg-slate-50 cursor-pointer text-[10px] font-mono uppercase tracking-widest font-black transition-all">
                            <span><Upload size={14} className="inline mr-1" /> Selecionar e Cortar Otimizado</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handlePhotoSelect(e, "construction")}
                              className="hidden"
                            />
                          </label>
                          <p className="text-[8.5px] text-slate-505 text-slate-400">
                            A foto do celular de canteiro será comprimida de forma invisível para não travar a abertura do site de seus clientes.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => { setIsEditingConstruction(false); setEditingConstructionItem(null); }}
                        className="px-4.5 py-2.5 text-[10px] uppercase font-mono tracking-wider font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-5 py-2.5 text-[10px] uppercase font-mono tracking-wider font-black text-white bg-slate-900 hover:bg-slate-800 cursor-pointer disabled:bg-slate-400"
                      >
                        {loading ? "Salvando..." : "Salvar no Diário"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* TAB INSTITUTIONAL ABOUT */}
            {activeTab === "history" && (
              <form onSubmit={handleSaveAbout} className="bg-white border border-slate-200 p-6 space-y-5">
                <div>
                  <h3 className="text-lg font-serif uppercase font-bold text-slate-900 tracking-wide">
                    Sobre Nós e História Institucional
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Gerencie os textos descritivos que provam sua solidez, reputação e credenciamento perante o CREA-MG.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Marcador de Tempo / Subtítulo</label>
                      <input 
                        type="text"
                        value={aboutForm.subtitle}
                        onChange={(e) => setAboutForm(prev => ({ ...prev, subtitle: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                        placeholder="Ex: Desde 2020 • Compromisso Técnico"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1 font-sans">Título Principal de Apresentação</label>
                      <input 
                        type="text"
                        value={aboutForm.title}
                        onChange={(e) => setAboutForm(prev => ({ ...prev, title: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                        placeholder="Ex: Uma trajetória de valor e rigor CREA-MG..."
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Primeiro Parágrafo (Apresentação Geral)</label>
                    <textarea 
                      rows={2}
                      value={aboutForm.paragraph1}
                      onChange={(e) => setAboutForm(prev => ({ ...prev, paragraph1: e.target.value }))}
                      className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Segundo Parágrafo (Experiência & Trajetória)</label>
                    <textarea 
                      rows={3}
                      value={aboutForm.paragraph2}
                      onChange={(e) => setAboutForm(prev => ({ ...prev, paragraph2: e.target.value }))}
                      className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Terceiro Parágrafo (Diferenciais de Engenharia)</label>
                    <textarea 
                      rows={3}
                      value={aboutForm.paragraph3}
                      onChange={(e) => setAboutForm(prev => ({ ...prev, paragraph3: e.target.value }))}
                      className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Citação / Frase de Impacto</label>
                      <textarea 
                        rows={2}
                        value={aboutForm.quote}
                        onChange={(e) => setAboutForm(prev => ({ ...prev, quote: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Autor / Assinatura da Citação</label>
                      <input 
                        type="text"
                        value={aboutForm.quoteAuthor}
                        onChange={(e) => setAboutForm(prev => ({ ...prev, quoteAuthor: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 bg-slate-900 lg:hover:bg-slate-850 text-white text-[11px] font-mono font-black uppercase tracking-widest px-6 py-3.5 cursor-pointer disabled:bg-slate-400"
                  >
                    <Save size={14} /> Salvar Alterações Institucionais
                  </button>
                </div>
              </form>
            )}

            {/* TAB GENERAL CONTACT & ACCREDITATIONS SETTINGS */}
            {activeTab === "settings" && (
              <form onSubmit={handleSaveConfig} className="bg-white border border-slate-200 p-6 space-y-5">
                <div>
                  <h3 className="text-lg font-serif uppercase font-bold text-slate-900 tracking-wide">
                    Configurações Gerais do Site
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Atualize os principais canais de contato e documentação legal que alimentam os botões flutuantes, cabeçalhos, rodapés e links automáticos de WhatsApp.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Número de WhatsApp (Apenas Números com DDI)</label>
                      <input 
                        type="text"
                        required
                        value={config.phone}
                        onChange={(e) => setConfig(prev => ({ ...prev, phone: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800 placeholder-slate-400"
                        placeholder="Ex: 5531996592438 (Sem espaços ou hifens)"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-0.5">Mensagem Inicial do WhatsApp</label>
                      <span className="text-[8.5px] text-slate-400 italic block mb-1">Esta mensagem abre carregada para o cliente enviar</span>
                      <input 
                        type="text"
                        value={config.whatsappMessage}
                        onChange={(e) => setConfig(prev => ({ ...prev, whatsappMessage: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Email Institucional Comercial</label>
                      <input 
                        type="email"
                        required
                        value={config.email}
                        onChange={(e) => setConfig(prev => ({ ...prev, email: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Formatação Exibida de Telefone</label>
                      <input 
                        type="text"
                        required
                        value={config.phoneFormatted}
                        onChange={(e) => setConfig(prev => ({ ...prev, phoneFormatted: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800"
                        placeholder="Ex: (31) 99659-2438"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Inscrição CREA do Engenheiro Responsável</label>
                      <input 
                        type="text"
                        required
                        value={config.crea}
                        onChange={(e) => setConfig(prev => ({ ...prev, crea: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-850"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">CNPJ da Construtora</label>
                      <input 
                        type="text"
                        required
                        value={config.cnpj}
                        onChange={(e) => setConfig(prev => ({ ...prev, cnpj: e.target.value }))}
                        className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-850"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">Região de Atuação (Rodapé/Contatos)</label>
                    <input 
                      type="text"
                      value={config.address}
                      onChange={(e) => setConfig(prev => ({ ...prev, address: e.target.value }))}
                      className="bg-slate-50 border border-slate-200 w-full p-2.5 text-xs text-slate-800"
                      placeholder="Ex: Minas Gerais, Brasil"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white text-[11px] font-mono font-black uppercase tracking-widest px-6 py-3.5 cursor-pointer"
                  >
                    <Save size={14} /> Atualizar Canais Técnicos
                  </button>
                </div>
              </form>
            )}

            {/* TAB LEADS MANAGEMENT */}
            {activeTab === "leads" && (
              <div className="bg-white border border-slate-200 p-6 space-y-6 text-slate-800">
                <div className="text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="text-lg font-serif uppercase font-bold text-slate-900 tracking-wide">
                      Leads Comercial & Briefings CUB
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Consulte, filtre e interaja com as propostas comerciais geradas pelas simulações interativas no site.
                    </p>
                  </div>
                  <div className="bg-slate-100 px-3 py-1.5 border border-slate-200 font-mono text-[9px] text-slate-700 uppercase font-black text-right self-start sm:self-auto">
                    Total: {leadProposals.length} propostas ({leadProposals.filter(l => l.status === "novo").length} novas)
                  </div>
                </div>

                {/* Filters Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-left">
                  <div className="md:col-span-2">
                    <label className="text-[9px] uppercase font-mono font-bold text-slate-500 block mb-1">Buscar por Nome / Contato</label>
                    <input
                      type="text"
                      className="bg-white border border-slate-200 w-full p-2.5 text-xs text-slate-850 focus:outline-none focus:ring-1 focus:ring-slate-900 rounded-none h-[38px]"
                      placeholder="Ex: Carlos Heitor..."
                      value={leadSearch}
                      onChange={(e) => setLeadSearch(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="text-[9px] uppercase font-mono font-bold text-slate-500 block mb-1">Filtrar por Status</label>
                    <select
                      className="bg-white border border-slate-200 w-full p-2.5 text-xs text-slate-850 focus:outline-none focus:ring-1 focus:ring-slate-900 rounded-none h-[38px]"
                      value={leadFilterStatus}
                      onChange={(e) => setLeadFilterStatus(e.target.value)}
                    >
                      <option value="all">Todos os Status</option>
                      <option value="novo">Novos / Não Lidos</option>
                      <option value="atendimento">Em Atendimento</option>
                      <option value="fechado">Fechado (Contratado)</option>
                      <option value="perdido">Perdido</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] uppercase font-mono font-bold text-slate-500 block mb-1">Filtrar por Tipo</label>
                    <select
                      className="bg-white border border-slate-200 w-full p-2.5 text-xs text-slate-850 focus:outline-none focus:ring-1 focus:ring-slate-900 rounded-none h-[38px]"
                      value={leadFilterProject}
                      onChange={(e) => setLeadFilterProject(e.target.value)}
                    >
                      <option value="all">Todos os Projetos</option>
                      <option value="residential">Residencial</option>
                      <option value="commercial">Corporativo</option>
                      <option value="reforma">Reforma</option>
                      <option value="contato_direto">Mensagem Direta</option>
                    </select>
                  </div>
                </div>

                {/* Leads List */}
                <div className="space-y-4">
                  {filteredLeads.length === 0 ? (
                    <div className="p-12 text-center text-slate-400 border border-dashed border-slate-200 text-xs font-mono uppercase">
                      Nenhum lead ou proposta comercial cadastrada corresponde aos filtros ativos.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {filteredLeads.map((lead) => {
                        const isEstimate = lead.estimated_area > 0;
                        const dateFormatted = new Date(lead.created_at).toLocaleString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        });

                        return (
                          <div 
                            key={lead.id} 
                            className={`p-5 border text-left flex flex-col justify-between gap-4 transition-all duration-200 bg-white ${
                              lead.status === "novo" 
                                ? "border-amber-500 shadow-sm bg-amber-50/5" 
                                : "border-slate-200 bg-slate-50/20"
                            }`}
                          >
                            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-4 border-b border-slate-100">
                              <div className="space-y-1">
                                <span className="text-[9px] font-mono text-slate-400 bg-white border border-slate-200 px-2 py-0.5 font-bold uppercase rounded-none">
                                  Recebido em: {dateFormatted}
                                </span>
                                <h4 className="text-sm font-black text-slate-900 uppercase font-sans tracking-tight pt-1">
                                  {lead.name}
                                </h4>
                                <div className="text-xs text-slate-500 space-y-0.5">
                                  <p>📳 Tel/WhatsApp: <strong className="text-slate-800">{lead.phone}</strong></p>
                                  {lead.email && <p>✉️ Email: <span className="text-blue-600 underline cursor-pointer hover:text-blue-800">{lead.email}</span></p>}
                                </div>
                              </div>

                              <div className="flex flex-col items-start md:items-end gap-2 text-left md:text-right">
                                {isEstimate ? (
                                  <>
                                    <span className="bg-amber-150 text-amber-900 border border-amber-300 px-2.5 py-0.5 font-sans text-[9px] font-bold uppercase">
                                      Briefing Estimativo CUB
                                    </span>
                                    <div className="mt-1">
                                      <p className="text-[8px] uppercase font-mono text-slate-400 font-bold">Área & Padrão:</p>
                                      <p className="text-xs font-semibold text-slate-900 leading-none">
                                        {lead.estimated_area} m² · <span className="uppercase">{lead.budget_range}</span>
                                      </p>
                                      <strong className="text-sm font-mono text-amber-600 block mt-1">
                                        {lead.estimated_value}
                                      </strong>
                                    </div>
                                  </>
                                ) : (
                                  <>
                                    <span className="bg-slate-900 text-white px-2.5 py-0.5 font-sans text-[9px] font-bold uppercase">
                                      Mensagem Direta
                                    </span>
                                    <p className="text-[10px] text-slate-400 italic">Retorno comercial solicitado</p>
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Message Block */}
                            <div className="bg-slate-50 p-4 border-l-2 border-slate-300 text-left">
                              <p className="text-[8px] font-mono uppercase text-slate-400 font-bold mb-1">
                                Observações do Lead:
                              </p>
                              <p className="text-xs font-normal text-slate-700 leading-relaxed font-sans whitespace-pre-wrap">
                                {lead.message || "Cliente preferiu não deixar observações adicionais."}
                              </p>
                            </div>

                            {/* Options and Operational Bar */}
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-slate-100">
                              <div className="flex items-center gap-3">
                                <span className="text-[9px] font-mono uppercase font-bold text-slate-400">Status do Processo:</span>
                                <div className="flex bg-slate-100 border border-slate-200 p-0.5 rounded-none text-[9px]">
                                  {[
                                    { id: "novo", label: "Novo", color: "text-amber-700 bg-white border border-amber-100" },
                                    { id: "atendimento", label: "Atendimento", color: "text-blue-700 bg-white border border-blue-105" },
                                    { id: "fechado", label: "Contratado", color: "text-emerald-700 bg-white border border-emerald-105" },
                                    { id: "perdido", label: "Perdido", color: "text-rose-700 bg-white border border-rose-105" }
                                  ].map((st) => {
                                    const isSel = lead.status === st.id;
                                    return (
                                      <button
                                        key={st.id}
                                        onClick={() => handleUpdateLeadStatus(lead.id, st.id)}
                                        className={`px-2.5 py-0.5 uppercase font-bold tracking-wider font-mono cursor-pointer transition-colors ${
                                          isSel 
                                            ? st.color + " shadow-sm font-black" 
                                            : "text-slate-400 hover:text-slate-800"
                                        }`}
                                      >
                                        {st.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* WhatsApp Contact buttons */}
                              <div className="flex items-center justify-end gap-2 text-right">
                                <a
                                  href={`https://wa.me/55${lead.phone.replace(/\D/g, "")}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-3 py-1.5 bg-slate-900 border border-slate-900 text-amber-500 hover:text-white hover:bg-slate-850 font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer"
                                >
                                  Iniciar WhatsApp ↗
                                </a>
                                <button
                                  onClick={() => handleDeleteLead(lead.id)}
                                  className="p-1 px-2.5 bg-rose-50 text-rose-600 rounded-none hover:bg-rose-100 transition-all font-mono text-[9px] font-bold uppercase cursor-pointer border border-rose-200/50"
                                >
                                  Excluir Lead
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB CATEGORIES MANAGEMENT */}
            {activeTab === "categories" && (
              <div className="bg-white border border-slate-200 p-6 space-y-6 text-slate-800">
                <div className="text-left">
                  <h3 className="text-lg font-serif uppercase font-bold text-slate-900 tracking-wide">
                    Categorias de Obra Dinâmicas
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Crie e organize as Categorias de Atuação de engenharia civil que alimentam os botões de filtros ativos do portfólio de casos de sucesso.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left: Table of Categories */}
                  <div className="lg:col-span-2 space-y-4 text-left">
                    <div className="bg-slate-950 text-white p-3 font-mono text-[10px] uppercase font-bold">
                      Categorias Cadastradas no Banco de Dados
                    </div>
                    <div className="border border-slate-200 overflow-hidden bg-white">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-slate-100 font-mono uppercase tracking-wider text-[9px] border-b border-slate-200 text-slate-700">
                            <th className="p-3">ID / Slug Técnico</th>
                            <th className="p-3">Nome da Categoria</th>
                            <th className="p-3 text-right">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-sans">
                          {categories.length === 0 ? (
                            <tr>
                              <td colSpan={3} className="p-8 text-center text-slate-400">
                                Carregando ou nenhuma categoria configurada...
                              </td>
                            </tr>
                          ) : (
                            categories.map((cat) => (
                              <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                                <td className="p-3 font-mono text-slate-500 font-medium">{cat.id}</td>
                                <td className="p-3 font-semibold text-slate-900">{cat.name}</td>
                                <td className="p-3 text-right space-x-2 whitespace-nowrap">
                                  <button
                                    onClick={() => setEditingCategory(cat)}
                                    className="p-1 px-2.5 bg-slate-900 text-amber-500 lg:hover:bg-slate-800 transition-all font-mono text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    Editar
                                  </button>
                                  <button
                                    onClick={() => handleDeleteCategory(cat.id)}
                                    disabled={["residential", "commercial", "reforma"].includes(cat.id)}
                                    className="p-1 px-2.5 bg-rose-50 text-rose-600 lg:hover:bg-rose-100 disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-400 transition-all font-mono text-[9px] font-bold uppercase cursor-pointer"
                                  >
                                    Excluir
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Right: Form to Create/Edit */}
                  <div className="bg-slate-55/65 border border-slate-200 p-5 space-y-4 text-left">
                    <div className="border-b border-slate-200 pb-2">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-700">
                        {editingCategory ? "Alterar Categoria" : "Nova Categoria"}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {editingCategory ? "Modifique o nome amigável de exibição" : "Cadastre abaixo os dados do novo segmento"}
                      </p>
                    </div>

                    <form onSubmit={handleSaveCategory} className="space-y-4">
                      <div>
                        <label className="text-[10px] font-bold text-slate-505 text-slate-500 uppercase tracking-widest block mb-1">
                          ID / Identificador (Apenas Letras/Hífen) *
                        </label>
                        <input
                          type="text"
                          required
                          disabled={!!editingCategory}
                          value={editingCategory ? editingCategory.id : newCategory.id}
                          onChange={(e) => {
                            const val = e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "");
                            setNewCategory(prev => ({ ...prev, id: val }));
                          }}
                          placeholder="Ex: saneamento, laudos-tecnicos"
                          className="bg-white border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500 font-mono disabled:bg-slate-100 disabled:text-slate-400"
                        />
                        {!editingCategory && (
                          <p className="text-[8px] text-slate-400 mt-1">Este ID é único e serve para URL e filtros técnicos.</p>
                        )}
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-505 text-slate-500 uppercase tracking-widest block mb-1">
                          Nome de Exibição Pública *
                        </label>
                        <input
                          type="text"
                          required
                          value={editingCategory ? editingCategory.name : newCategory.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            if (editingCategory) {
                              setEditingCategory(prev => prev ? ({ ...prev, name: val }) : null);
                            } else {
                              setNewCategory(prev => ({ ...prev, name: val }));
                            }
                          }}
                          placeholder="Ex: Saneamento e Drenagem"
                          className="bg-white border border-slate-200 w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div className="pt-2 flex gap-2">
                        {editingCategory && (
                          <button
                            type="button"
                            onClick={() => setEditingCategory(null)}
                            className="w-1/2 p-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-mono text-[10px] font-bold uppercase transition-all cursor-pointer text-center"
                          >
                            Cancelar
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={loading}
                          className={`p-2.5 bg-slate-900 hover:bg-slate-800 text-white font-mono text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer text-center ${editingCategory ? "w-1/2" : "w-full"}`}
                        >
                          {loading ? "Salvando..." : "Salvar"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Embedded Crop Overlays */}
      {fileToCrop && (
        <ImageCropperModal
          isOpen={cropModalOpen}
          file={fileToCrop}
          defaultAspectRatio={cropAspect}
          onClose={() => {
            setCropModalOpen(false);
            setFileToCrop(null);
            setCropTarget(null);
          }}
          onConfirm={handleCroppedFile}
        />
      )}
    </div>
  );
}
