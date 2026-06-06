import React, { useState, useEffect } from "react";
import { PortfolioItem } from "../types";
import { Maximize2, MapPin, Minimize2, ArrowRight, Home, Building, Hammer, Camera, ClipboardCheck, Layout, Eye, Construction, Trash2, Plus, ShieldAlert, X, Pencil, Upload } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { supabase } from "../lib/supabase";
import ImageCropperModal from "./ImageCropperModal";

interface ConstructionPhoto {
  id: string;
  title: string;
  phase: "Fundação" | "Estrutura" | "Alvenaria" | "Acabamento" | "Entrega";
  location: string;
  imageUrl: string;
  description: string;
  technicalDetails: string[];
}

interface PortfolioProps {
  adminUser?: any;
}

// Utility to parse Supabase Storage URLs to extract bucket & path for deletion
function parseSupabaseStorageUrl(url: string): { bucket: string; path: string } | null {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split("/");
    const objectIndex = pathParts.indexOf("object");
    if (objectIndex !== -1 && pathParts.length > objectIndex + 2) {
      // Structure: .../storage/v1/object/public/bucket_name/file_path
      // or sign/bucket_name/file_path
      const bucket = pathParts[objectIndex + 2];
      const path = pathParts.slice(objectIndex + 3).join("/");
      return { bucket, path: decodeURIComponent(path) };
    }
  } catch (e) {
    console.error("Erro ao analisar URL de arquivos do Supabase:", e);
  }
  return null;
}

const DEFAULT_PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
    title: "Residência Alphaville",
    category: "residential",
    location: "Condomínio Alphaville, Vespasiano - MG (Região Metropolitana)",
    area: "420m²",
    imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200",
    description: "Residência unifamiliar contemporânea projetada com vãos livres monumentais, integrando a cozinha gourmet ao deck com piscina de borda infinita. Toda a fundação foi dimensionada após sondagem detalhada de rocha, garantindo estabilidade absoluta.",
    highlights: ["Estrutura de concreto protendido", "Fachada minimalista em ripado amadeirado", "Sistema de energia fotovoltaica integrado", "Iluminação inteligente autônoma"]
  },
  {
    id: "b2c3d4e5-f67a-8b9c-0d1e-2f3a4b5c6d7e",
    title: "Residência Vale do Sol",
    category: "residential",
    location: "Santa Luzia - MG",
    area: "290m²",
    imageUrl: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200",
    description: "Casa de alto padrão focada no modernismo brasileiro. Elementos de cobogó trazem conforto bioclimático e ventilação cruzada para o living principal de pé-direito duplo. Acabamento fino com granitos da região.",
    highlights: ["Pé-direito duplo de 6m", "Piso de madeira e pátio interno", "Cisterna de reuso pluvial de 10.000L", "Projeto luminotécnico integrado"]
  },
  {
    id: "c3d4e5f6-7a8b-9c0d-1e2f-3a4b5c6d7e8f",
    title: "Edifício Residencial Magnólias",
    category: "commercial",
    location: "Belo Horizonte - MG (Bairro Castelo)",
    area: "1.850m²",
    imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=1200",
    description: "Edifício com 5 pavimentos e pilotis sob concreto armado convencional com lajes maciças. Planejamento rigoroso que permitiu a conclusão de 100% da superestrutura com 20 dias de antecipação cronológica.",
    highlights: ["Fachada sob pele de vidro", "Rígido controle tecnológico de fck=30Mpa", "Acessibilidade universal no pórtico", "Garagens subterrâneas amplas"]
  },
  {
    id: "d4e5f67a-8b9c-0d1e-2f3a-4b5c6d7e8f9a",
    title: "Clínica Médica Santa Cosme",
    category: "commercial",
    location: "Santa Luzia - MG",
    area: "480m²",
    imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200",
    description: "Construção corporativa projetada para máxima modularidade interna. Atende rigorosamente a todas as normas exigidas pela ANVISA (RDC 50) de assepsia, acessibilidade ativa e climatização de salas cirúrgicas.",
    highlights: ["Instalações elétricas estabilizadas", "Rede de gases medicinais integrada", "Salas com isolamento acústico premium", "Fachada imponente de ACM azul e cinza"]
  },
  {
    id: "e5f67a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b",
    title: "Retrofit e Ampliação Industrial",
    category: "reforma",
    location: "Distrito Industrial, Santa Luzia - MG",
    area: "650m²",
    imageUrl: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=1200",
    description: "Reestruturação e reforço de pilares em pavilhão industrial de metalurgia para receber novas pontes rolantes de grande porte. Execução meticulosa de reforço via encamisamento de concreto.",
    highlights: ["Reforço estrutural de fundação", "Cálculo analítico de estacas raiz", "Prazos ajustados em turnos noturnos", "Zero paralisações na fábrica vizinha"]
  },
  {
    id: "f67a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1c",
    title: "Ampliação Residencial Lagoa Santa",
    category: "reforma",
    location: "Lagoa Santa - MG",
    area: "180m²",
    imageUrl: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200",
    description: "Projeto de expansion agregando deck gourmet suspenso, adega climatizada subterrânea e academia a uma residência existente. Compatibilização impecável para não afetar as conexões estruturais originais.",
    highlights: ["Pilares metálicos esbeltos", "Submuramento sob sapatas existentes", "Conclusão limpa e sem avarias", "Acabamentos finos em microcimento"]
  }
];

const DEFAULT_CATEGORIES = [
  { id: "residential", name: "Residencial Alto Padrão" },
  { id: "commercial", name: "Comercial & Edifícios" },
  { id: "reforma", name: "Reformas & Reforço" }
];

export default function Portfolio({ adminUser }: PortfolioProps) {
  const [activeTab, setActiveTab] = useState<"projects" | "photos">("projects");
  const [filter, setFilter] = useState<string>("all");
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(DEFAULT_CATEGORIES);
  const [loadingCategories, setLoadingCategories] = useState<boolean>(true);
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<ConstructionPhoto | null>(null);
  
  // State for fetching photos dynamically from Supabase
  const [constructionPhotos, setConstructionPhotos] = useState<ConstructionPhoto[]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState<boolean>(true);

  // Load portfolio items dynamically from Supabase, with automatic default seeding fallback
  const [portfolioItems, setPortfolioItems] = useState<PortfolioItem[]>([]);
  const [loadingPortfolio, setLoadingPortfolio] = useState<boolean>(true);

  // States for Admin photo registration
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [savingNewPhoto, setSavingNewPhoto] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [newPhoto, setNewPhoto] = useState({
    title: "",
    phase: "Fundação" as const,
    location: "",
    imageUrl: "",
    description: "",
    technicalDetails: ""
  });
  const [addUploadFile, setAddUploadFile] = useState<File | null>(null);
  const [isDragActiveAdd, setIsDragActiveAdd] = useState(false);

  // States for Admin photo editing
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingPhoto, setEditingPhoto] = useState<ConstructionPhoto | null>(null);
  const [savingEditPhoto, setSavingEditPhoto] = useState(false);
  const [editPhotoForm, setEditPhotoForm] = useState({
    title: "",
    phase: "Fundação" as "Fundação" | "Estrutura" | "Alvenaria" | "Acabamento" | "Entrega",
    location: "",
    imageUrl: "",
    description: "",
    technicalDetails: ""
  });
  const [editUploadFile, setEditUploadFile] = useState<File | null>(null);
  const [isDragActiveEdit, setIsDragActiveEdit] = useState(false);

  // States for custom deletion confirmation modal
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [photoToDelete, setPhotoToDelete] = useState<ConstructionPhoto | null>(null);
  const [deletingPhotoId, setDeletingPhotoId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  // States for Admin Success Case registration
  const [isAddCaseModalOpen, setIsAddCaseModalOpen] = useState(false);
  const [savingNewCase, setSavingNewCase] = useState(false);
  const [newCaseError, setNewCaseError] = useState<string | null>(null);
  const [newCaseForm, setNewCaseForm] = useState({
    title: "",
    category: "residential",
    location: "",
    area: "",
    imageUrl: "",
    description: "",
    highlights: ""
  });
  const [caseAddUploadFile, setCaseAddUploadFile] = useState<File | null>(null);
  const [isDragActiveCaseAdd, setIsDragActiveCaseAdd] = useState(false);

  // States for Admin Success Case editing
  const [isEditCaseModalOpen, setIsEditCaseModalOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<PortfolioItem | null>(null);
  const [savingEditCase, setSavingEditCase] = useState(false);
  const [editCaseForm, setEditCaseForm] = useState({
    title: "",
    category: "residential",
    location: "",
    area: "",
    imageUrl: "",
    description: "",
    highlights: ""
  });
  const [caseEditUploadFile, setCaseEditUploadFile] = useState<File | null>(null);
  const [isDragActiveCaseEdit, setIsDragActiveCaseEdit] = useState(false);

  // States for Admin Success Case deleting
  const [isDeleteCaseModalOpen, setIsDeleteCaseModalOpen] = useState(false);
  const [caseToDelete, setCaseToDelete] = useState<PortfolioItem | null>(null);
  const [deletingCaseId, setDeletingCaseId] = useState<string | null>(null);
  const [deleteCaseError, setDeleteCaseError] = useState<string | null>(null);

  // States for client-side Image Cropping & Compression (Otimização)
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [fileToCrop, setFileToCrop] = useState<File | null>(null);
  const [cropTarget, setCropTarget] = useState<"diario-add" | "diario-edit" | "portfolio-add" | "portfolio-edit" | null>(null);
  const [cropDefaultAspect, setCropDefaultAspect] = useState<"4:3" | "16:9" | "free">("4:3");

  const triggerImageCropper = (file: File, target: "diario-add" | "diario-edit" | "portfolio-add" | "portfolio-edit", defaultAspect: "4:3" | "16:9" | "free") => {
    setFileToCrop(file);
    setCropTarget(target);
    setCropDefaultAspect(defaultAspect);
    setCropModalOpen(true);
  };

  const handleCroppedFileConfirm = (croppedFile: File) => {
    if (cropTarget === "diario-add") {
      setAddUploadFile(croppedFile);
    } else if (cropTarget === "diario-edit") {
      setEditUploadFile(croppedFile);
    } else if (cropTarget === "portfolio-add") {
      setCaseAddUploadFile(croppedFile);
    } else if (cropTarget === "portfolio-edit") {
      setCaseEditUploadFile(croppedFile);
    }
    setCropModalOpen(false);
    setFileToCrop(null);
    setCropTarget(null);
  };

  useEffect(() => {
    async function loadPhotos() {
      try {
        setLoadingPhotos(true);
        const { data, error } = await supabase
          .from("construction_photos")
          .select("*")
          .order("created_at", { ascending: true });

        if (error) {
          throw error;
        }

        if (data && data.length > 0) {
          const mapped: ConstructionPhoto[] = data.map((item: any) => ({
            id: item.id?.toString() || `supabase_${Math.random()}`,
            title: item.title,
            phase: item.phase,
            location: item.location,
            imageUrl: item.image_url || item.imageUrl || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1200",
            description: item.description,
            technicalDetails: Array.isArray(item.technical_details)
              ? item.technical_details
              : Array.isArray(item.technicalDetails)
              ? item.technicalDetails
              : []
          }));
          setConstructionPhotos(mapped);
        } else {
          setConstructionPhotos([]);
        }
      } catch (err) {
        console.error("Erro ao carregar fotos do Supabase:", err);
        setConstructionPhotos([]);
      } finally {
        setLoadingPhotos(false);
      }
    }

    loadPhotos();

    window.addEventListener("wrp_construction_updated", loadPhotos);
    return () => window.removeEventListener("wrp_construction_updated", loadPhotos);
  }, []);

  useEffect(() => {
    async function loadPortfolio() {
      try {
        setLoadingPortfolio(true);
        const { data, error } = await supabase
          .from("portfolio_items")
          .select("*")
          .order("created_at", { ascending: false });

        if (error) {
          throw error;
        }

        if (data && data.length > 0) {
          const mapped: PortfolioItem[] = data.map((item: any) => ({
            id: item.id?.toString() || `supabase_${Math.random()}`,
            title: item.title,
            category: item.category,
            location: item.location,
            area: item.area,
            imageUrl: item.image_url || item.imageUrl || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200",
            description: item.description,
            highlights: Array.isArray(item.highlights) ? item.highlights : []
          }));
          setPortfolioItems(mapped);
        } else {
          setPortfolioItems(DEFAULT_PORTFOLIO_ITEMS);
        }
      } catch (err) {
        console.warn("Sem conexão com tabela portfolio_items do Supabase, usando dados offline:", err);
        setPortfolioItems(DEFAULT_PORTFOLIO_ITEMS);
      } finally {
        setLoadingPortfolio(false);
      }
    }

    loadPortfolio();

    window.addEventListener("wrp_portfolio_updated", loadPortfolio);
    return () => window.removeEventListener("wrp_portfolio_updated", loadPortfolio);
  }, []);

  useEffect(() => {
    async function loadCategories() {
      try {
        setLoadingCategories(true);
        const { data, error } = await supabase
          .from("portfolio_categories")
          .select("*")
          .order("created_at", { ascending: true });

        if (error) {
          throw error;
        }

        if (data && data.length > 0) {
          setCategories(data.map((cat: any) => ({ id: cat.id, name: cat.name })));
        } else {
          setCategories(DEFAULT_CATEGORIES);
        }
      } catch (err) {
        console.warn("Sem conexão com tabela portfolio_categories, utilizando categorias padrão:", err);
        setCategories(DEFAULT_CATEGORIES);
      } finally {
        setLoadingCategories(false);
      }
    }

    loadCategories();

    window.addEventListener("wrp_categories_updated", loadCategories);
    return () => window.removeEventListener("wrp_categories_updated", loadCategories);
  }, []);

  // Helper function to upload files to Supabase Storage matching exact Buckets > IMG > IMG_CANTEIRO setup
  const uploadImageToSupabase = async (file: File): Promise<string> => {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `construction_${Math.random().toString(36).substring(2, 11)}_${Date.now()}.${fileExt}`;
    
    // Explicitly configure user's bucket and subpath from attachment
    const targetBucket = "IMG";
    const subFolder = "IMG_CANTEIRO";
    const filePath = `${subFolder}/${fileName}`;
    
    console.log(`Iniciando upload de arquivo para Supabase no Bucket: "${targetBucket}", caminho: "${filePath}"`);
    
    try {
      // Step 1: Attempt upload directly into capital-cased "IMG" bucket, folder "IMG_CANTEIRO"
      const { data, error } = await supabase.storage.from(targetBucket).upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });
      
      if (error) {
        console.warn("Falha no upload para o bucket primário 'IMG':", error.message);
        
        // If 'IMG' doesn't exist, we will try dynamically inspecting available public buckets as fallback
        const { data: buckets } = await supabase.storage.listBuckets();
        if (buckets && buckets.length > 0) {
          // Look for any bucket with matching name regardless of casing, or any public bucket
          const matchedBucket = buckets.find(b => b.name.toUpperCase() === "IMG") || buckets.find(b => b.public) || buckets[0];
          const actualBucketName = matchedBucket.name;
          console.log(`Usando bucket de backup detectado como: "${actualBucketName}"`);
          
          const { data: fallbackData, error: fallbackError } = await supabase.storage
            .from(actualBucketName)
            .upload(`${subFolder}/${fileName}`, file, {
              cacheControl: '3600',
              upsert: true
            });
            
          if (fallbackError) {
            throw fallbackError;
          }
          
          const { data: urlData } = supabase.storage.from(actualBucketName).getPublicUrl(`${subFolder}/${fileName}`);
          return urlData.publicUrl;
        } else {
          throw error;
        }
      }
      
      const { data: urlData } = supabase.storage.from(targetBucket).getPublicUrl(filePath);
      return urlData.publicUrl;
    } catch (err: any) {
      console.error("Erro completo no processamento de upload do arquivo:", err);
      const errorMessage = err.message || "";
      
      // Personalized guidance for the user in Portuguese, in case bucket or permission setup needs support:
      if (errorMessage.includes("not found") || errorMessage.includes("does not exist") || errorMessage.includes("Bucket") || (err as any).status === 404) {
        throw new Error(
          `⚠️ BUCKET DE ARMAZENAMENTO OU DIRETÓRIO DO SUPABASE NÃO LOCALIZADO!\n\n` +
          `Embora você possua a pasta no seu portal, verifique se o bucket 'IMG' está marcado como público.\n\n` +
          `Para corrigir perfeitamente de forma rápida, execute este comando no SQL Editor do seu portal Supabase:\n\n` +
          `-- SQL para garantir o balde público correto:\n` +
          `INSERT INTO storage.buckets (id, name, public) VALUES ('IMG', 'IMG', true) ON CONFLICT (id) DO NOTHING;\n\n` +
          `Em seguida, tente o upload neste painel administrativo novamente!\n` +
          `*(Lembrete: Caso queira pular o upload por arquivo temporariamente, você pode preencher o campo de URL direta de imagem).*`
        );
      }
      throw err;
    }
  };

  const startEditPhoto = (photo: ConstructionPhoto) => {
    setEditingPhoto(photo);
    setEditPhotoForm({
      title: photo.title,
      phase: photo.phase,
      location: photo.location,
      imageUrl: photo.imageUrl,
      description: photo.description,
      technicalDetails: photo.technicalDetails.join(", ")
    });
    setEditUploadFile(null);
    setActionError(null);
    setIsEditModalOpen(true);
  };

  const triggerDeleteConfirm = (photo: ConstructionPhoto) => {
    setPhotoToDelete(photo);
    setDeleteError(null);
    setIsDeleteModalOpen(true);
  };

  const executePhotoDeletion = async () => {
    if (!photoToDelete) return;
    
    setDeletingPhotoId(photoToDelete.id);
    setDeleteError(null);

    try {
      // 1. Delete record from Database with explicit response tracking
      const { error } = await supabase
        .from("construction_photos")
        .delete()
        .eq("id", photoToDelete.id);

      if (error) {
        throw error;
      }

      // 2. Delete file from Storage if applicable
      const storageDetails = parseSupabaseStorageUrl(photoToDelete.imageUrl);
      if (storageDetails) {
        const { bucket, path } = storageDetails;
        const { error: storageError } = await supabase.storage.from(bucket).remove([path]);
        if (storageError) {
          console.warn("Aviso ao deletar imagem física do Storage (pode ser contornado):", storageError);
        }
      }

      // 3. Remove from localized state view
      setConstructionPhotos((prev) => prev.filter((p) => p.id !== photoToDelete.id));
      
      // Close modal and reset state
      setIsDeleteModalOpen(false);
      setPhotoToDelete(null);
    } catch (e: any) {
      console.error("Erro ao deletar foto do Supabase:", e);
      
      const errorMessage = e.message || "";
      let detailedError = errorMessage;
      if (errorMessage.includes("policy") || errorMessage.includes("permission") || errorMessage.includes("violates") || errorMessage.includes("insufficient")) {
        detailedError = 
          `Sua instrução de exclusão foi bloqueada pelas políticas de segurança (RLS) do Supabase.\n\n` +
          `Para resolver isso de forma definitiva, execute o comando RLS do arquivo schema.sql no SQL Editor do seu console Supabase para liberar o DELETE.`;
      }
      setDeleteError(detailedError);
    } finally {
      setDeletingPhotoId(null);
    }
  };

  const handleEditPhotoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;

    setSavingEditPhoto(true);
    setActionError(null);

    try {
      let finalImageUrl = editPhotoForm.imageUrl;

      // Upload new file if provided
      if (editUploadFile) {
        finalImageUrl = await uploadImageToSupabase(editUploadFile);
        
        // Let's attempt to delete OLD file from Supabase Storage
        if (editingPhoto.imageUrl && editingPhoto.imageUrl !== finalImageUrl) {
          const oldStorageDetails = parseSupabaseStorageUrl(editingPhoto.imageUrl);
          if (oldStorageDetails) {
            const { bucket, path } = oldStorageDetails;
            await supabase.storage.from(bucket).remove([path]);
          }
        }
      }

      const detailsArray = editPhotoForm.technicalDetails
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const { error } = await supabase
        .from("construction_photos")
        .update({
          title: editPhotoForm.title,
          phase: editPhotoForm.phase,
          location: editPhotoForm.location,
          image_url: finalImageUrl,
          description: editPhotoForm.description,
          technical_details: detailsArray
        })
        .eq("id", editingPhoto.id);

      if (error) {
        throw error;
      }

      // Update localized React state
      setConstructionPhotos((prev) =>
        prev.map((photo) =>
          photo.id === editingPhoto.id
            ? {
                ...photo,
                title: editPhotoForm.title,
                phase: editPhotoForm.phase,
                location: editPhotoForm.location,
                imageUrl: finalImageUrl,
                description: editPhotoForm.description,
                technicalDetails: detailsArray
              }
            : photo
        )
      );

      setIsEditModalOpen(false);
      setEditingPhoto(null);
      setEditUploadFile(null);
    } catch (err: any) {
      console.error("Erro ao atualizar foto no Supabase:", err);
      setActionError(err.message || "Problemas ao processar o salvamento das atualizações.");
    } finally {
      setSavingEditPhoto(false);
    }
  };

  const handleAddPhotoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNewPhoto(true);
    setActionError(null);

    try {
      let finalImageUrl = newPhoto.imageUrl;

      // Upload added file if present
      if (addUploadFile) {
        finalImageUrl = await uploadImageToSupabase(addUploadFile);
      }

      if (!finalImageUrl) {
        throw new Error("Por favor, selecione um arquivo de imagem para upload ou insira uma URL estática.");
      }

      // Formats the technical details input separated by commas
      const detailsArray = newPhoto.technicalDetails
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      // Inserts directly into Supabase construction_photos table
      const { data, error } = await supabase
        .from("construction_photos")
        .insert([
          {
            title: newPhoto.title,
            phase: newPhoto.phase,
            location: newPhoto.location,
            image_url: finalImageUrl,
            description: newPhoto.description,
            technical_details: detailsArray
          }
        ])
        .select();

      if (error) {
        throw error;
      }

      const newlyweds = data && data[0] ? data[0] : null;
      if (newlyweds) {
        const mappedPhoto: ConstructionPhoto = {
          id: newlyweds.id?.toString() || `supabase_${Math.random()}`,
          title: newlyweds.title,
          phase: newlyweds.phase,
          location: newlyweds.location,
          imageUrl: newlyweds.image_url || newlyweds.imageUrl || finalImageUrl,
          description: newlyweds.description,
          technicalDetails: Array.isArray(newlyweds.technical_details)
            ? newlyweds.technical_details
            : Array.isArray(newlyweds.technicalDetails)
            ? newlyweds.technicalDetails
            : detailsArray
        };
        setConstructionPhotos((prev) => [...prev, mappedPhoto]);
      } else {
        // Fallback live refresh
        const { data: refetched } = await supabase
          .from("construction_photos")
          .select("*")
          .order("created_at", { ascending: true });

        if (refetched) {
          const mappedRefetched = refetched.map((item: any) => ({
            id: item.id?.toString() || `supabase_${Math.random()}`,
            title: item.title,
            phase: item.phase,
            location: item.location,
            imageUrl: item.image_url || item.imageUrl,
            description: item.description,
            technicalDetails: Array.isArray(item.technical_details)
              ? item.technical_details
              : Array.isArray(item.technicalDetails)
              ? item.technicalDetails
              : []
          }));
          setConstructionPhotos(mappedRefetched);
        }
      }

      // Restore states to default
      setNewPhoto({
        title: "",
        phase: "Fundação",
        location: "",
        imageUrl: "",
        description: "",
        technicalDetails: ""
      });
      setAddUploadFile(null);
      setIsAddModalOpen(false);
    } catch (err: any) {
      console.error("Erro ao cadastrar foto no Supabase:", err);
      setActionError(err.message || "Problemas ao processar o salvamento no banco de dados.");
    } finally {
      setSavingNewPhoto(false);
    }
  };

  const startEditCase = (caseItem: PortfolioItem) => {
    setEditingCase(caseItem);
    setEditCaseForm({
      title: caseItem.title,
      category: caseItem.category,
      location: caseItem.location,
      area: caseItem.area,
      imageUrl: caseItem.imageUrl,
      description: caseItem.description,
      highlights: caseItem.highlights.join(", ")
    });
    setCaseEditUploadFile(null);
    setNewCaseError(null);
    setIsEditCaseModalOpen(true);
  };

  const triggerDeleteCaseConfirm = (caseItem: PortfolioItem) => {
    setCaseToDelete(caseItem);
    setDeleteCaseError(null);
    setIsDeleteCaseModalOpen(true);
  };

  const executeCaseDeletion = async () => {
    if (!caseToDelete) return;

    setDeletingCaseId(caseToDelete.id);
    setDeleteCaseError(null);

    try {
      // Verifica se o ID é uma representação de UUID válida para evitar erro de sintaxe no Supabase (ex: 'proj_01' legado)
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(caseToDelete.id);

      if (isUuid) {
        // 1. Apaga do banco de dados portfolio_items apenas se for UUID válido
        const { error } = await supabase
          .from("portfolio_items")
          .delete()
          .eq("id", caseToDelete.id);

        if (error) {
          throw error;
        }

        // 2. Apaga imagem do Storage se ela pertencer ao Storage
        const storageDetails = parseSupabaseStorageUrl(caseToDelete.imageUrl);
        if (storageDetails) {
          const { bucket, path } = storageDetails;
          const { error: storageError } = await supabase.storage.from(bucket).remove([path]);
          if (storageError) {
            console.warn("Aviso ao deletar imagem física do Storage (pode ser contornado):", storageError);
          }
        }
      } else {
        console.info("ID estático ou offline detectado. Ignorando exclusão remota no Supabase e limpando localmente:", caseToDelete.id);
      }

      // 3. Atualiza estado do React
      setPortfolioItems((prev) => prev.filter((item) => item.id !== caseToDelete.id));

      setIsDeleteCaseModalOpen(false);
      setCaseToDelete(null);
    } catch (err: any) {
      console.error("Erro ao excluir caso de sucesso:", err);
      const errorMessage = err.message || "";
      let detailedError = errorMessage;
      if (errorMessage.includes("policy") || errorMessage.includes("permission") || errorMessage.includes("violates") || errorMessage.includes("insufficient")) {
        detailedError = 
          `Sua instrução de exclusão foi bloqueada pelas políticas de segurança (RLS) do Supabase.\n\n` +
          `Para resolver isso de forma definitiva, execute o comando RLS do arquivo schema.sql no SQL Editor do seu console Supabase para liberar o DELETE.`;
      }
      setDeleteCaseError(detailedError);
    } finally {
      setDeletingCaseId(null);
    }
  };

  const handleEditCaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCase) return;

    setSavingEditCase(true);
    setNewCaseError(null);

    try {
      let finalImageUrl = editCaseForm.imageUrl;

      if (caseEditUploadFile) {
        finalImageUrl = await uploadImageToSupabase(caseEditUploadFile);

        // Apagar imagem antiga se alterou
        if (editingCase.imageUrl && editingCase.imageUrl !== finalImageUrl) {
          const oldStorageDetails = parseSupabaseStorageUrl(editingCase.imageUrl);
          if (oldStorageDetails) {
            const { bucket, path } = oldStorageDetails;
            await supabase.storage.from(bucket).remove([path]);
          }
        }
      }

      const highlightsArray = editCaseForm.highlights
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(editingCase.id);

      if (isUuid) {
        const { error } = await supabase
          .from("portfolio_items")
          .update({
            title: editCaseForm.title,
            category: editCaseForm.category,
            location: editCaseForm.location,
            area: editCaseForm.area,
            image_url: finalImageUrl,
            description: editCaseForm.description,
            highlights: highlightsArray
          })
          .eq("id", editingCase.id);

        if (error) {
          throw error;
        }
      } else {
        console.info("ID estático ou offline detectado. Atualizando apenas em estado local:", editingCase.id);
      }

      setPortfolioItems((prev) =>
        prev.map((item) =>
          item.id === editingCase.id
            ? {
                ...item,
                title: editCaseForm.title,
                category: editCaseForm.category,
                location: editCaseForm.location,
                area: editCaseForm.area,
                imageUrl: finalImageUrl,
                description: editCaseForm.description,
                highlights: highlightsArray
              }
            : item
        )
      );

      setIsEditCaseModalOpen(false);
      setEditingCase(null);
      setCaseEditUploadFile(null);
    } catch (err: any) {
      console.error("Erro ao atualizar caso de sucesso no Supabase:", err);
      setNewCaseError(err.message || "Problemas ao processar o salvamento das atualizações.");
    } finally {
      setSavingEditCase(false);
    }
  };

  const handleAddCaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNewCase(true);
    setNewCaseError(null);

    try {
      let finalImageUrl = newCaseForm.imageUrl;

      if (caseAddUploadFile) {
        finalImageUrl = await uploadImageToSupabase(caseAddUploadFile);
      }

      if (!finalImageUrl) {
        throw new Error("Por favor, selecione um arquivo de imagem para upload ou insira uma URL estática.");
      }

      const highlightsArray = newCaseForm.highlights
        .split(",")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);

      const { data, error } = await supabase
        .from("portfolio_items")
        .insert([
          {
            title: newCaseForm.title,
            category: newCaseForm.category,
            location: newCaseForm.location,
            area: newCaseForm.area,
            image_url: finalImageUrl,
            description: newCaseForm.description,
            highlights: highlightsArray
          }
        ])
        .select();

      if (error) {
        throw error;
      }

      const newlyCreated = data && data[0] ? data[0] : null;
      if (newlyCreated) {
        const mappedCase: PortfolioItem = {
          id: newlyCreated.id?.toString() || `supabase_${Math.random()}`,
          title: newlyCreated.title,
          category: newlyCreated.category,
          location: newlyCreated.location,
          area: newlyCreated.area,
          imageUrl: newlyCreated.image_url || newlyCreated.imageUrl || finalImageUrl,
          description: newlyCreated.description,
          highlights: Array.isArray(newlyCreated.highlights) ? newlyCreated.highlights : highlightsArray
        };
        setPortfolioItems((prev) => [mappedCase, ...prev]);
      } else {
        // Recarregar os itens para atualização em tempo real
        const { data: refetched } = await supabase
          .from("portfolio_items")
          .select("*")
          .order("created_at", { ascending: false });

        if (refetched) {
          const mappedRefetched = refetched.map((item: any) => ({
            id: item.id?.toString() || `supabase_${Math.random()}`,
            title: item.title,
            category: item.category,
            location: item.location,
            area: item.area,
            imageUrl: item.image_url || item.imageUrl,
            description: item.description,
            highlights: Array.isArray(item.highlights) ? item.highlights : []
          }));
          setPortfolioItems(mappedRefetched);
        }
      }

      setNewCaseForm({
        title: "",
        category: "residential",
        location: "",
        area: "",
        imageUrl: "",
        description: "",
        highlights: ""
      });
      setCaseAddUploadFile(null);
      setIsAddCaseModalOpen(false);
    } catch (err: any) {
      console.error("Erro ao cadastrar caso de sucesso no Supabase:", err);
      setNewCaseError(err.message || "Problemas ao processar o salvamento no banco de dados.");
    } finally {
      setSavingNewCase(false);
    }
  };

  const filteredItems = portfolioItems.filter(
    (item) => filter === "all" || item.category === filter
  );

  return (
    <section id="portfolio" className="py-24 bg-white border-t border-slate-200 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header styling */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-16 gap-6">
          <div className="text-left max-w-2xl">
            <p className="text-xs text-amber-600 font-mono tracking-[0.25em] uppercase font-bold">Portfólio & Engenharia</p>
            <h2 className="text-3xl md:text-5xl font-serif text-slate-900 mt-4 leading-[1.2]">
              Obras que traduzem engenharia de <span className="italic text-slate-500 font-light">alta performance</span>.
            </h2>
            <p className="text-sm text-slate-500 mt-4 leading-relaxed font-normal">
              A WRP combina excelência arquitetônica e solidez técnica. Explore nossos estudos de caso concluídos ou acompanhe nossos registros reais diretamente dos canteiros de obras em Minas Gerais.
            </p>
          </div>

          {/* Main Selectable Tabs: Projects vs. Live Photos */}
          <div className="flex bg-slate-100 p-1 divide-x divide-slate-200 border border-slate-200 rounded-none self-start md:self-end">
            <button
              onClick={() => setActiveTab("projects")}
              className={`px-5 py-3 text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                activeTab === "projects"
                  ? "bg-white text-slate-900 shadow-sm font-black"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Layout size={14} className={activeTab === "projects" ? "text-amber-600" : "text-slate-400"} />
              Casos De Sucesso
            </button>
            <button
              onClick={() => setActiveTab("photos")}
              className={`px-5 py-3 text-xs font-bold uppercase tracking-widest transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                activeTab === "photos"
                  ? "bg-white text-slate-900 shadow-sm font-black"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              <Camera size={14} className={activeTab === "photos" ? "text-amber-600" : "text-slate-400"} />
              Fotos reais do canteiro
            </button>
          </div>
        </div>

        {/* Dynamic Panel 1: Completed projects / cases */}
        <AnimatePresence mode="wait">
          {activeTab === "projects" ? (
            <motion.div
              key="projects-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {adminUser && (
                <div className="bg-slate-950 border border-amber-500/20 p-5 flex flex-col sm:flex-row gap-4 justify-between items-center text-left">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></span>
                    <div>
                      <p className="text-xs text-white font-bold font-sans uppercase tracking-widest font-mono">Painel de Administração (Casos de Sucesso)</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">Adicione, edite ou remova estudos de casos de sucesso em tempo real.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setNewCaseError(null);
                      setNewCaseForm({
                        title: "",
                        category: "residential",
                        location: "",
                        area: "",
                        imageUrl: "",
                        description: "",
                        highlights: ""
                      });
                      setCaseAddUploadFile(null);
                      setIsAddCaseModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 font-bold font-sans text-slate-950 px-4.5 py-2 text-[10px] uppercase tracking-wider select-none shrink-0 cursor-pointer"
                  >
                    <Plus size={12} /> Cadastrar Estudo de Caso
                  </button>
                </div>
              )}

              {/* Elegant Category Filters */}
              <div className="flex flex-wrap gap-2 justify-start md:justify-end border-b border-slate-100 pb-6">
                {[
                  { id: "all", label: "Todos", icon: null },
                  ...categories.map(cat => {
                    let Icon: any = Hammer;
                    if (cat.id === "residential") Icon = Home;
                    else if (cat.id === "commercial") Icon = Building;
                    else if (cat.id === "reforma") Icon = Hammer;
                    else Icon = Layout; // Custom dynamic category icon
                    return { id: cat.id, label: cat.name, icon: Icon };
                  })
                ].map((btn) => {
                  const Icon = btn.icon;
                  return (
                    <button
                      key={btn.id}
                      onClick={() => setFilter(btn.id)}
                      className={`px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest rounded-none transition-all duration-300 flex items-center gap-2 cursor-pointer ${
                        filter === btn.id
                          ? "bg-slate-900 text-white shadow-sm"
                          : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-950 border border-slate-200"
                      }`}
                    >
                      {Icon && <Icon size={12} className={filter === btn.id ? "text-amber-500" : "text-slate-500"} />}
                      {btn.label}
                    </button>
                  );
                })}
              </div>

              {loadingPortfolio ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="bg-slate-50 border border-slate-200 flex flex-col overflow-hidden animate-pulse">
                      <div className="aspect-video bg-slate-200 w-full" />
                      <div className="p-6 space-y-4 bg-white flex-grow">
                        <div className="space-y-2">
                          <div className="h-3 bg-slate-100 w-1/4" />
                          <div className="h-4 bg-slate-200 w-3/4" />
                        </div>
                        <div className="space-y-2">
                          <div className="h-3 bg-slate-100 w-full" />
                          <div className="h-3 bg-slate-100 w-5/6" />
                        </div>
                        <div className="pt-4 border-t border-slate-50 flex justify-between">
                          <div className="h-3 bg-slate-100 w-1/4" />
                          <div className="h-3 bg-slate-100 w-1/4" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredItems.length === 0 ? (
                <div className="py-20 text-center border-2 border-dashed border-slate-200 bg-slate-50 text-slate-500 font-sans text-xs flex flex-col items-center justify-center gap-3">
                  <ClipboardCheck className="text-slate-300" size={32} />
                  <span>Nenhum portfólio de sucesso localizado para a categoria selecionada.</span>
                </div>
              ) : (
                <motion.div
                  layout
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                  {filteredItems.map((item) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.4 }}
                      key={item.id}
                      className="group relative bg-[#ffffff] rounded-none overflow-hidden border border-slate-200 hover:border-slate-400 hover:shadow-xl transition-all duration-300 flex flex-col h-full"
                    >
                      {/* Horizontal decor line */}
                      <div className="h-[3px] w-full bg-slate-100 group-hover:bg-amber-600 transition-colors duration-300" />
                      
                      {/* Image Wrap */}
                      <div className="relative aspect-video overflow-hidden bg-slate-100">
                        <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/0 transition-all duration-300 z-10" />
                        <img
                          src={item.imageUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-700"
                        />
                        {/* Category Pill */}
                        <span className="absolute top-4 left-4 bg-slate-900/90 text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-none z-20">
                          {categories.find(c => c.id === item.category)?.name || item.category}
                        </span>

                        {adminUser && (
                          <div className="absolute top-4 right-4 flex items-center gap-1.5 z-30">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditCase(item);
                              }}
                              className="bg-slate-950/90 hover:bg-amber-500 hover:text-slate-950 border border-slate-800 hover:border-amber-400 text-white p-2 rounded-none transition-all cursor-pointer shadow-md flex items-center justify-center h-8 w-8"
                              title="Editar este caso de sucesso"
                            >
                              <Pencil size={12} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerDeleteCaseConfirm(item);
                              }}
                              className="bg-slate-950/90 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-white p-2 rounded-none transition-all cursor-pointer shadow-md flex items-center justify-center h-8 w-8"
                              title="Remover este caso de sucesso"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Info Content */}
                      <div className="p-6 flex flex-col flex-grow text-left">
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono tracking-wider">
                          <MapPin size={11} className="text-amber-600" />
                          <span>{item.location.split(",")[0]}</span>
                        </div>

                        <h3 className="text-lg font-bold text-slate-900 mt-2 font-sans group-hover:text-amber-600 transition-colors">
                          {item.title}
                        </h3>

                        <p className="text-xs text-slate-500 font-normal mt-3 line-clamp-3 leading-relaxed">
                          {item.description}
                        </p>

                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
                          <span className="text-[10px] font-mono font-bold text-slate-700 uppercase tracking-widest">
                            Área: {item.area}
                          </span>
                          <button
                            onClick={() => setSelectedItem(item)}
                            className="inline-flex items-center gap-1 text-[10px] text-slate-900 hover:text-amber-600 font-bold tracking-widest uppercase transition-colors cursor-pointer"
                          >
                            Ver Detalhes
                            <ArrowRight size={12} className="text-amber-500" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </motion.div>
          ) : (
            /* Panel 2: On-site raw construction photos */
            <motion.div
              key="photos-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 text-left"
            >
              <div className="p-4 bg-amber-50/70 border border-amber-200/50 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex gap-3 items-center">
                  <div className="p-2 bg-amber-100 text-amber-700 rounded-none">
                    <ClipboardCheck size={20} />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Obras reais, técnica autêntica</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Veja imagens genuínas de nossos canteiros. Responsabilidade técnica do Eng. Wilian Ramos.</p>
                  </div>
                </div>
                <div className="text-[10px] bg-slate-900 text-amber-500 px-3 py-1 font-mono uppercase tracking-wider font-bold">
                  CREA-MG: 181791/D
                </div>
              </div>

              {adminUser && (
                <div className="bg-slate-950 border border-amber-500/20 p-5 flex flex-col sm:flex-row gap-4 justify-between items-center text-left">
                  <div className="flex items-center gap-3">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0"></span>
                    <div>
                      <p className="text-xs text-white font-bold font-sans uppercase tracking-widest">Painel de Administração do Engenheiro</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">Adicione ou remova fotos dinâmicas de canteiros de obras em tempo real.</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setActionError(null);
                      setIsAddModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 font-bold font-sans text-slate-950 px-4.5 py-2 text-[10px] uppercase tracking-wider select-none shrink-0 cursor-pointer"
                  >
                    <Plus size={12} /> Cadastrar Nova Foto
                  </button>
                </div>
              )}

              {/* Photos Grid - Photorealistic documentation approach */}
              {loadingPhotos ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="bg-slate-50 border border-slate-200 flex flex-col overflow-hidden animate-pulse">
                      <div className="aspect-video bg-slate-200 w-full" />
                      <div className="p-6 space-y-4 bg-white flex-grow">
                        <div className="space-y-2">
                          <div className="h-3 bg-slate-100 w-1/4" />
                          <div className="h-4 bg-slate-200 w-3/4" />
                        </div>
                        <div className="space-y-2">
                          <div className="h-3 bg-slate-100 w-full" />
                          <div className="h-3 bg-slate-100 w-5/6" />
                        </div>
                        <div className="pt-4 border-t border-slate-50 flex justify-between">
                          <div className="h-3 bg-slate-100 w-1/4" />
                          <div className="h-3 bg-slate-100 w-1/4" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : constructionPhotos.length === 0 ? (
                <div className="text-center py-20 px-6 border border-dashed border-slate-300 bg-slate-50 rounded-none flex flex-col items-center justify-center">
                  <Construction className="text-slate-400 mb-4 animate-pulse" size={36} />
                  <p className="text-sm font-bold text-slate-700 uppercase tracking-wider">Aguardando Fotos Reais de Obras</p>
                  <p className="text-xs text-slate-500 mt-2 max-w-md text-center leading-relaxed font-normal">
                    Nenhuma foto do canteiro está cadastrada no momento. 
                    Por favor, execute o script SQL correspondente no console do painel do Supabase para renderizar as fotos reais cadastradas.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {constructionPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      onClick={() => setSelectedPhoto(photo)}
                      className="group relative cursor-pointer bg-slate-50 border border-slate-200 hover:border-slate-900 hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden"
                    >
                      {/* Image space with overlay on hover */}
                      <div className="relative aspect-video overflow-hidden bg-slate-100">
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transform scale-100 group-hover:scale-105 transition-transform duration-700"
                        />
                        <div className="absolute inset-y-0 inset-x-0 bg-slate-950/20 group-hover:bg-slate-950/40 transition-colors duration-300 z-10 flex items-center justify-center">
                          <div className="bg-slate-900/95 text-white p-3 rounded-none opacity-0 group-hover:opacity-100 translate-y-3 group-hover:translate-y-0 transition-all duration-350 z-20 flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase">
                            <Eye size={12} className="text-amber-500" />
                            Visualizar Análise
                          </div>
                        </div>

                        {/* Phase Badge */}
                        <span className="absolute top-4 left-4 bg-amber-600 text-white text-[8px] font-black tracking-widest uppercase px-2.5 py-1 rounded-none z-20">
                          {photo.phase}
                        </span>

                        {adminUser && (
                          <div className="absolute top-4 right-4 flex items-center gap-1.5 z-30">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                startEditPhoto(photo);
                              }}
                              className="bg-slate-950/90 hover:bg-amber-500 hover:text-slate-950 border border-slate-800 hover:border-amber-400 text-white p-2 rounded-none transition-all cursor-pointer shadow-md flex items-center justify-center h-8 w-8"
                              title="Editar esta foto e descrição"
                            >
                              <Pencil size={12} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerDeleteConfirm(photo);
                              }}
                              className="bg-slate-950/90 hover:bg-rose-600 border border-slate-800 hover:border-rose-500 text-white p-2 rounded-none transition-all cursor-pointer shadow-md flex items-center justify-center h-8 w-8"
                              title="Remover esta foto em definitivo"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Bottom Technical summary */}
                      <div className="p-6 flex flex-col flex-grow justify-between border-t border-slate-100 bg-white">
                        <div>
                          <span className="text-[9px] font-mono text-slate-400 block uppercase tracking-wider">
                            📍 {photo.location.split("-")[0]}
                          </span>
                          <h4 className="text-base font-bold text-slate-900 mt-1 font-sans line-clamp-1 group-hover:text-amber-600 transition-colors">
                            {photo.title}
                          </h4>
                          <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                            {photo.description}
                          </p>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[10px]">
                          <span className="font-mono text-slate-400">FASE: {photo.phase.toUpperCase()}</span>
                          <span className="text-amber-600 font-bold tracking-widest uppercase flex items-center gap-1">
                            Ver memorial <ArrowRight size={10} />
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Big Case details Modal */}
        <AnimatePresence>
          {selectedItem && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-none shadow-2xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col text-left border border-slate-300"
              >
                {/* Image in Modal */}
                <div className="relative aspect-video w-full bg-slate-100 flex-shrink-0">
                  <img
                    src={selectedItem.imageUrl}
                    alt={selectedItem.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="absolute top-4 right-4 bg-slate-950/90 hover:bg-amber-600 text-white p-2.5 rounded-none transition-colors cursor-pointer border border-slate-800"
                  >
                    <Minimize2 size={16} />
                  </button>
                </div>

                {/* Scrollable details contents */}
                <div className="p-8 overflow-y-auto space-y-6">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-amber-600 font-bold">
                      Dossiê Técnico de Engenharia
                    </span>
                    <h3 className="text-2xl font-serif text-slate-900 mt-1">
                      {selectedItem.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-2 flex items-center gap-1.5">
                      <MapPin size={12} className="text-amber-600" />
                      {selectedItem.location}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-y border-slate-200 py-3.5 font-mono text-center">
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest">Área Construída</span>
                      <strong className="text-base text-slate-900 mt-1 block font-serif">{selectedItem.area}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest">Responsável Técnico</span>
                      <strong className="text-xs text-slate-700 mt-1.5 block font-sans font-bold">Eng. Wilian Ramos (CREA-MG)</strong>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-2 font-mono">
                      Memorial e Solução Técnica
                    </h4>
                    <p className="text-sm font-normal text-slate-600 leading-relaxed">
                      {selectedItem.description}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-3 font-mono">
                      Pontos Técnicos em Destaque
                    </h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedItem.highlights.map((h, i) => (
                        <li key={i} className="text-xs flex items-center gap-2.5 text-slate-700 bg-slate-50 border border-slate-150 p-3 rounded-none">
                          <span className="h-1.5 w-1.5 bg-amber-600" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono">ID: WRP_{selectedItem.id.toUpperCase()}</span>
                    <button
                      onClick={() => {
                        const target = document.getElementById("contato");
                        if (target) {
                          target.scrollIntoView({ behavior: "smooth" });
                        }
                        setSelectedItem(null);
                      }}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold tracking-widest uppercase px-6 py-3.5 rounded-none transition-colors cursor-pointer shadow-md"
                    >
                      Desejo algo similar
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Big On-site Photo Details Modal */}
        <AnimatePresence>
          {selectedPhoto && (
            <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white rounded-none shadow-2xl overflow-hidden max-w-3xl w-full max-h-[90vh] flex flex-col text-left border border-slate-300"
              >
                {/* Image in Modal */}
                <div className="relative aspect-video w-full bg-slate-100 flex-shrink-0">
                  <img
                    src={selectedPhoto.imageUrl}
                    alt={selectedPhoto.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => setSelectedPhoto(null)}
                    className="absolute top-4 right-4 bg-slate-950/90 hover:bg-amber-600 text-white p-2.5 rounded-none transition-colors cursor-pointer border border-slate-800"
                  >
                    <Minimize2 size={16} />
                  </button>
                  {/* Phase overlay */}
                  <span className="absolute bottom-4 left-4 bg-amber-600 text-white text-[9px] font-black tracking-widest uppercase px-3 py-1.5 rounded-none">
                    Fase Construtiva: {selectedPhoto.phase}
                  </span>
                </div>

                {/* Scrollable details contents */}
                <div className="p-8 overflow-y-auto space-y-6">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-slate-400 font-bold">
                      Laudo Registrado in loco (Canteiro de Obras)
                    </span>
                    <h3 className="text-2xl font-serif text-slate-900 mt-1">
                      {selectedPhoto.title}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono mt-2 flex items-center gap-1.5">
                      <MapPin size={12} className="text-amber-600" />
                      {selectedPhoto.location}
                    </p>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 border-l-4 border-l-amber-500">
                    <p className="text-xs text-slate-400 font-mono uppercase tracking-wider font-bold">Resumo da Execução de Engenharia</p>
                    <p className="text-sm font-normal text-slate-700 mt-1.5 leading-relaxed">
                      {selectedPhoto.description}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-bold text-slate-900 uppercase tracking-widest mb-3 font-mono">
                      Metodologia & Controle Tecnológico Aplicado
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {selectedPhoto.technicalDetails.map((detail, idx) => (
                        <div key={idx} className="bg-slate-50/50 border border-slate-200 p-3 flex flex-col justify-between">
                          <span className="text-[10px] font-mono text-amber-600 font-bold block mb-2">PROCESSO #0{idx+1}</span>
                          <span className="text-xs text-slate-600 leading-normal">{detail}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-mono block">RESPONSÁVEL TÉCNICO:</span>
                      <strong className="text-[11px] text-slate-800 font-sans uppercase font-bold">Eng. Wilian Ramos — CREA-MG</strong>
                    </div>
                    <button
                      onClick={() => {
                        const target = document.getElementById("contato");
                        if (target) {
                          target.scrollIntoView({ behavior: "smooth" });
                        }
                        setSelectedPhoto(null);
                      }}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold tracking-widest uppercase px-6 py-3.5 rounded-none transition-colors cursor-pointer shadow-md"
                    >
                      Consultar esta fase
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal de Cadastro de Nova Foto pelo Engenheiro/Admin */}
        <AnimatePresence>
          {isAddModalOpen && (
            <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden max-w-lg w-full flex flex-col text-left border border-slate-300 my-8"
              >
                <div className="bg-slate-900 px-6 py-5 text-white flex justify-between items-center relative border-b border-amber-600/30">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-amber-500 font-bold block mb-1">
                      Gerenciar Banco de Imagens
                    </span>
                    <h3 className="text-base font-serif tracking-wide uppercase font-bold flex items-center gap-2">
                      <Plus size={16} className="text-amber-500" />
                      Inserir Foto do Canteiro
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setActionError(null);
                      setAddUploadFile(null);
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-850 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-700"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleAddPhotoSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto w-full">
                  {actionError && (
                    <div className="bg-rose-50 border-l-4 border-rose-600 p-3.5 flex gap-3 text-rose-800 text-xs text-left">
                      <ShieldAlert size={18} className="flex-shrink-0 text-rose-600" />
                      <div>
                        <p className="font-bold">Erro ao salvar</p>
                        <p className="mt-0.5 leading-relaxed whitespace-pre-line">{actionError}</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Título do Registro
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Concretagem Ativa da Laje"
                        value={newPhoto.title}
                        onChange={(e) => setNewPhoto({ ...newPhoto, title: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Fase da Obra
                      </label>
                      <select
                        value={newPhoto.phase}
                        onChange={(e) => setNewPhoto({ ...newPhoto, phase: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                      >
                        <option value="Fundação">Fundação</option>
                        <option value="Estrutura">Estrutura</option>
                        <option value="Alvenaria">Alvenaria</option>
                        <option value="Acabamento">Acabamento</option>
                        <option value="Entrega">Entrega</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Localização (Cidade, UF - Local)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Santa Luzia, MG - Residência Vale do Sol"
                      value={newPhoto.location}
                      onChange={(e) => setNewPhoto({ ...newPhoto, location: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  {/* Drag & Drop File Upload Region */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Imagem da Obra (Upload ou URL)
                    </label>
                    
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragActiveAdd(true);
                      }}
                      onDragLeave={() => setIsDragActiveAdd(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragActiveAdd(false);
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          triggerImageCropper(e.dataTransfer.files[0], "diario-add", "16:9");
                        }
                      }}
                      className={`border-2 border-dashed p-5 text-center transition-all cursor-pointer ${
                        isDragActiveAdd
                          ? "border-amber-500 bg-amber-50/50"
                          : addUploadFile
                          ? "border-emerald-500 bg-emerald-50/20"
                          : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
                      }`}
                      onClick={() => document.getElementById("add-file-input")?.click()}
                    >
                      <input
                        id="add-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            triggerImageCropper(e.target.files[0], "diario-add", "16:9");
                          }
                        }}
                      />
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <Upload size={18} className={addUploadFile ? "text-emerald-600 animate-bounce" : "text-slate-400"} />
                        <p className="text-[11px] font-bold text-slate-700">
                          {addUploadFile ? "Imagem selecionada com sucesso!" : "Arraste a foto ou clique para escolher"}
                        </p>
                        <p className="text-[10px] text-slate-400 font-normal">
                          {addUploadFile ? `${addUploadFile.name} (${(addUploadFile.size / 1024 / 1024).toFixed(2)} MB)` : "PNG, JPG, WEBP de alta resolução"}
                        </p>
                      </div>
                    </div>

                    {addUploadFile && (
                      <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[10px] text-emerald-800">
                        <span>Arquivo pronto para envio automático ao Supabase Storage.</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setAddUploadFile(null);
                          }}
                          className="text-rose-600 hover:text-rose-800 font-bold"
                        >
                          Limpar
                        </button>
                      </div>
                    )}
                    
                    {!addUploadFile && (
                      <div className="space-y-1 pt-1.5">
                        <span className="text-[9px] text-slate-400 font-mono block">OU INSERIR URL DA IMAGEM DIRETAMENTE:</span>
                        <input
                          type="url"
                          placeholder="https://exemplo.com/laje.jpg"
                          value={newPhoto.imageUrl}
                          onChange={(e) => setNewPhoto({ ...newPhoto, imageUrl: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2 text-[11px] rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Descrição Técnica (Relatório do canteiro)
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Descreva minuciosamente as técnicas envolvidas nessa foto..."
                      value={newPhoto.description}
                      onChange={(e) => setNewPhoto({ ...newPhoto, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Detalhes Técnicos (Separados por Vírgula)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Concreto fck=35Mpa, Slump test in loco, Estaca raiz 10m"
                      value={newPhoto.technicalDetails}
                      onChange={(e) => setNewPhoto({ ...newPhoto, technicalDetails: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    <span className="text-[10px] text-slate-400 block font-mono mt-1">
                      Escreva cada detalhe separado por vírgula para formatação elegante em memorial descritivo.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={savingNewPhoto}
                    className="w-full bg-slate-900 hover:bg-slate-850 text-white text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-400 mt-2"
                  >
                    {savingNewPhoto ? (
                      <span className="flex items-center gap-1.5 justify-center">
                        Cadastrando Obra... Referenciando Storage...
                      </span>
                    ) : (
                      "Salvar Registro de Obra"
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal de Edição de Foto e Descrição pelo Engenheiro/Admin */}
        <AnimatePresence>
          {isEditModalOpen && (
            <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden max-w-lg w-full flex flex-col text-left border border-slate-300 my-8"
              >
                <div className="bg-slate-900 px-6 py-5 text-white flex justify-between items-center relative border-b border-amber-600/30">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-amber-500 font-bold block mb-1">
                      Painel do Engenheiro
                    </span>
                    <h3 className="text-base font-serif tracking-wide uppercase font-bold flex items-center gap-2">
                      <Pencil size={14} className="text-amber-500" />
                      Editar Registro de Obra
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setIsEditModalOpen(false);
                      setActionError(null);
                      setEditingPhoto(null);
                      setEditUploadFile(null);
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-850 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-700"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleEditPhotoSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto w-full">
                  {actionError && (
                    <div className="bg-rose-50 border-l-4 border-rose-600 p-3.5 flex gap-3 text-rose-800 text-xs text-left">
                      <ShieldAlert size={18} className="flex-shrink-0 text-rose-600" />
                      <div>
                        <p className="font-bold">Erro ao salvar atualizações</p>
                        <p className="mt-0.5 leading-relaxed whitespace-pre-line">{actionError}</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Título do Registro
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Concretagem Ativa da Laje"
                        value={editPhotoForm.title}
                        onChange={(e) => setEditPhotoForm({ ...editPhotoForm, title: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Fase da Obra
                      </label>
                      <select
                        value={editPhotoForm.phase}
                        onChange={(e) => setEditPhotoForm({ ...editPhotoForm, phase: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                      >
                        <option value="Fundação">Fundação</option>
                        <option value="Estrutura">Estrutura</option>
                        <option value="Alvenaria">Alvenaria</option>
                        <option value="Acabamento">Acabamento</option>
                        <option value="Entrega">Entrega</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Localização (Cidade, UF - Local)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Santa Luzia, MG - Residência Vale do Sol"
                      value={editPhotoForm.location}
                      onChange={(e) => setEditPhotoForm({ ...editPhotoForm, location: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>

                  {/* Drag & Drop File Upload Region for Edit */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Substituir Foto Atual (Opcional - Upload ou URL)
                    </label>
                    
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragActiveEdit(true);
                      }}
                      onDragLeave={() => setIsDragActiveEdit(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragActiveEdit(false);
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          triggerImageCropper(e.dataTransfer.files[0], "diario-edit", "16:9");
                        }
                      }}
                      className={`border-2 border-dashed p-5 text-center transition-all cursor-pointer ${
                        isDragActiveEdit
                          ? "border-amber-500 bg-amber-50/50"
                          : editUploadFile
                          ? "border-emerald-500 bg-emerald-50/20"
                          : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
                      }`}
                      onClick={() => document.getElementById("edit-file-input")?.click()}
                    >
                      <input
                        id="edit-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            triggerImageCropper(e.target.files[0], "diario-edit", "16:9");
                          }
                        }}
                      />
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <Upload size={18} className={editUploadFile ? "text-emerald-600 animate-bounce" : "text-slate-400"} />
                        <p className="text-[11px] font-bold text-slate-700">
                          {editUploadFile ? "Nova imagem pronta para substituição!" : "Arraste uma nova foto para substituir ou clique para escolher"}
                        </p>
                        <p className="text-[10px] text-slate-400 font-normal">
                          {editUploadFile ? `${editUploadFile.name} (${(editUploadFile.size / 1024 / 1024).toFixed(2)} MB)` : "Deixe vazio para manter a imagem atual"}
                        </p>
                      </div>
                    </div>

                    {editUploadFile && (
                      <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[10px] text-emerald-800">
                        <span>Sua nova imagem substituirá a anterior no banco e no Storage.</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditUploadFile(null);
                          }}
                          className="text-rose-600 hover:text-rose-800 font-bold"
                        >
                          Manter foto antiga
                        </button>
                      </div>
                    )}
                    
                    {!editUploadFile && (
                      <div className="space-y-1 pt-1.5">
                        <span className="text-[9px] text-slate-400 font-mono block">OU ATUALIZAR URL DA IMAGEM diretamente:</span>
                        <input
                          type="url"
                          placeholder="https://exemplo.com/laje.jpg"
                          value={editPhotoForm.imageUrl}
                          onChange={(e) => setEditPhotoForm({ ...editPhotoForm, imageUrl: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2 text-[11px] rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Descrição Técnica (Relatório do canteiro)
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Descreva minuciosamente as técnicas envolvidas nessa foto..."
                      value={editPhotoForm.description}
                      onChange={(e) => setEditPhotoForm({ ...editPhotoForm, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Detalhes Técnicos (Separados por Vírgula)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Concreto fck=35Mpa, Slump test in loco, Estaca raiz 10m"
                      value={editPhotoForm.technicalDetails}
                      onChange={(e) => setEditPhotoForm({ ...editPhotoForm, technicalDetails: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    <span className="text-[10px] text-slate-400 block font-mono mt-1">
                      Escreva cada detalhe separado por vírgula para formatação elegante em memorial descritivo.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={savingEditPhoto}
                    className="w-full bg-slate-900 hover:bg-slate-850 text-white text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-400 mt-2"
                  >
                    {savingEditPhoto ? (
                      <span className="flex items-center gap-1.5 justify-center">
                        Salvando Alterações... Referenciando Storage...
                      </span>
                    ) : (
                      "Salvar Alterações"
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal de Exclusão de Foto e Descrição pelo Engenheiro/Admin */}
        <AnimatePresence>
          {isDeleteModalOpen && photoToDelete && (
            <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden max-w-md w-full flex flex-col text-left border border-slate-300"
              >
                <div className="bg-slate-950 px-6 py-5 text-white flex justify-between items-center relative border-b border-rose-600/30">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-rose-500 font-bold block mb-1">
                      Ação Irreversível
                    </span>
                    <h3 className="text-base font-serif tracking-wide uppercase font-bold flex items-center gap-2">
                      <Trash2 size={14} className="text-rose-500" />
                      Confirmar Exclusão
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setIsDeleteModalOpen(false);
                      setPhotoToDelete(null);
                      setDeleteError(null);
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-900 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-800"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  {deleteError && (
                    <div className="bg-rose-50 border-l-4 border-rose-600 p-3.5 flex gap-3 text-rose-800 text-xs text-left">
                      <ShieldAlert size={18} className="flex-shrink-0 text-rose-600" />
                      <div>
                        <p className="font-bold">Erro ao excluir</p>
                        <p className="mt-0.5 leading-relaxed whitespace-pre-line">{deleteError}</p>
                      </div>
                    </div>
                  )}

                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 text-amber-900 text-xs leading-relaxed space-y-2">
                    <p className="font-bold uppercase tracking-wider flex items-center gap-1.5">
                      ⚠️ Atenção:
                    </p>
                    <p>
                      Esta ação irá excluir permanentemente o registro de obra do banco de dados e remover a imagem hospedada no seu Supabase Storage (se aplicável).
                    </p>
                  </div>

                  <div className="border border-slate-200 p-4 bg-slate-50 space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                      Registro Selecionado:
                    </p>
                    <h4 className="text-sm font-bold text-slate-800">{photoToDelete.title}</h4>
                    <div className="flex gap-4 text-xs text-slate-500 font-mono">
                      <span>FASE: {photoToDelete.phase.toUpperCase()}</span>
                      <span>📍 {photoToDelete.location}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsDeleteModalOpen(false);
                        setPhotoToDelete(null);
                        setDeleteError(null);
                      }}
                      className="flex-1 border border-slate-300 hover:bg-slate-50 bg-white text-slate-700 text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none transition-all text-center cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={deletingPhotoId !== null}
                      onClick={executePhotoDeletion}
                      className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-rose-400"
                    >
                      {deletingPhotoId ? (
                        <span className="flex items-center gap-1.5 justify-center">
                          Excluindo...
                        </span>
                      ) : (
                        "Confirmar Exclusão"
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal de Cadastro de Caso de Sucesso */}
        <AnimatePresence>
          {isAddCaseModalOpen && (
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
                      <Layout size={14} className="text-amber-500" />
                      Cadastrar Novo Caso de Sucesso
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setIsAddCaseModalOpen(false);
                      setCaseAddUploadFile(null);
                      setNewCaseError(null);
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-900 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-800"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleAddCaseSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                  {newCaseError && (
                    <div className="bg-rose-50 border-l-4 border-rose-600 p-3.5 flex gap-3 text-rose-800 text-xs text-left">
                      <ShieldAlert size={18} className="flex-shrink-0 text-rose-600" />
                      <div>
                        <p className="font-bold">Aviso de Cadastro</p>
                        <p className="mt-0.5 leading-relaxed whitespace-pre-line">{newCaseError}</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Título do Projeto / Obra
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Residência Alphaville"
                        value={newCaseForm.title}
                        onChange={(e) => setNewCaseForm({ ...newCaseForm, title: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Categoria de Atuação
                      </label>
                      <select
                        required
                        value={newCaseForm.category}
                        onChange={(e) => setNewCaseForm({ ...newCaseForm, category: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 h-[38px]"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Localização Completa
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Vespasiano, MG (Bairro Alphaville)"
                        value={newCaseForm.location}
                        onChange={(e) => setNewCaseForm({ ...newCaseForm, location: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Área Construída / Atendida
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: 420m² ou Sob Demanda"
                        value={newCaseForm.area}
                        onChange={(e) => setNewCaseForm({ ...newCaseForm, area: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                      />
                    </div>
                  </div>

                  {/* Drag & Drop File Upload Area */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Foto de Portfólio (Upload direto ou Link)
                    </label>
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragActiveCaseAdd(true);
                      }}
                      onDragLeave={() => setIsDragActiveCaseAdd(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragActiveCaseAdd(false);
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          triggerImageCropper(e.dataTransfer.files[0], "portfolio-add", "4:3");
                        }
                      }}
                      className={`border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
                        isDragActiveCaseAdd
                          ? "border-amber-500 bg-amber-50/50"
                          : caseAddUploadFile
                          ? "border-emerald-500 bg-emerald-50/20"
                          : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
                      }`}
                      onClick={() => document.getElementById("case-add-file-input")?.click()}
                    >
                      <input
                        id="case-add-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            triggerImageCropper(e.target.files[0], "portfolio-add", "4:3");
                          }
                        }}
                      />
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <Upload size={18} className={caseAddUploadFile ? "text-emerald-600 animate-pulse" : "text-slate-400"} />
                        <p className="text-xs font-bold text-slate-800">
                          {caseAddUploadFile ? "Imagem anexada com sucesso!" : "Arraste a foto ou clique para fazer upload"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {caseAddUploadFile ? `${caseAddUploadFile.name} (${(caseAddUploadFile.size / 1024 / 1024).toFixed(2)} MB)` : "Será carregada na pasta IMG/IMG_CANTEIRO do bucket"}
                        </p>
                      </div>
                    </div>

                    {caseAddUploadFile && (
                      <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[10px] text-emerald-800 mt-1">
                        <span>Arquivo de imagem selecionado para upload automático na consolidação.</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCaseAddUploadFile(null);
                          }}
                          className="text-rose-600 hover:text-rose-800 font-bold"
                        >
                          Limpar arquivo
                        </button>
                      </div>
                    )}

                    {!caseAddUploadFile && (
                      <div className="space-y-1 pt-1.5">
                        <span className="text-[9px] text-slate-400 font-mono block">OU INSERIR URL DA IMAGEM DIRETAMENTE:</span>
                        <input
                          type="url"
                          placeholder="https://images.unsplash.com/photo-..."
                          value={newCaseForm.imageUrl}
                          onChange={(e) => setNewCaseForm({ ...newCaseForm, imageUrl: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2 text-[11px] rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Descrição Detalhada do Caso
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Relate os desafios superados, métodos de concretagem, sondagem e integrações arquitetônicas..."
                      value={newCaseForm.description}
                      onChange={(e) => setNewCaseForm({ ...newCaseForm, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Destaques e Diferenciais do Projeto (Separados por Vírgula)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Estrutura protendida, Sapata isolada, Microcimento premium, Painéis solares"
                      value={newCaseForm.highlights}
                      onChange={(e) => setNewCaseForm({ ...newCaseForm, highlights: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                    <span className="text-[10px] text-slate-400 block font-mono">
                      Cada ponto digitado entre vírgulas se transformará em um item com check na visualização estendida para o cliente.
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={savingNewCase}
                    className="w-full bg-slate-900 hover:bg-slate-850 text-white text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-400"
                  >
                    {savingNewCase ? "Processando Cadastro Estrutural..." : "Publicar Estudo de Caso de Sucesso"}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal de Edição de Caso de Sucesso */}
        <AnimatePresence>
          {isEditCaseModalOpen && editingCase && (
            <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4 overflow-y-auto">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden max-w-2xl w-full flex flex-col my-8 text-left border border-slate-300"
              >
                <div className="bg-slate-950 px-6 py-5 text-white flex justify-between items-center relative border-b border-amber-500/25">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-amber-500 font-bold block mb-1">
                      Painel Administrativo
                    </span>
                    <h3 className="text-base font-serif tracking-wide uppercase font-bold flex items-center gap-2">
                      <Pencil size={14} className="text-amber-500" />
                      Editar Caso de Sucesso
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setIsEditCaseModalOpen(false);
                      setEditingCase(null);
                      setCaseEditUploadFile(null);
                      setNewCaseError(null);
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-900 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-800"
                  >
                    <X size={16} />
                  </button>
                </div>

                <form onSubmit={handleEditCaseSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                  {newCaseError && (
                    <div className="bg-rose-50 border-l-4 border-rose-600 p-3.5 flex gap-3 text-rose-800 text-xs text-left">
                      <ShieldAlert size={18} className="flex-shrink-0 text-rose-600" />
                      <div>
                        <p className="font-bold">Aviso de Edição</p>
                        <p className="mt-0.5 leading-relaxed whitespace-pre-line">{newCaseError}</p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Título do Projeto / Obra
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Residência Vale do Sol"
                        value={editCaseForm.title}
                        onChange={(e) => setEditCaseForm({ ...editCaseForm, title: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-medium"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Categoria de Atuação
                      </label>
                      <select
                        required
                        value={editCaseForm.category}
                        onChange={(e) => setEditCaseForm({ ...editCaseForm, category: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 h-[38px]"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Localização Completa
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Lagoa Santa, MG"
                        value={editCaseForm.location}
                        onChange={(e) => setEditCaseForm({ ...editCaseForm, location: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                        Área Construída / Atendida
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: 350m²"
                        value={editCaseForm.area}
                        onChange={(e) => setEditCaseForm({ ...editCaseForm, area: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                      />
                    </div>
                  </div>

                  {/* Drag & Drop File Upload Region for Case Edit */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Substituir Foto Atual (Opcional - Upload ou URL)
                    </label>
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragActiveCaseAdd(true);
                      }}
                      onDragLeave={() => setIsDragActiveCaseAdd(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragActiveCaseAdd(false);
                        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                          triggerImageCropper(e.dataTransfer.files[0], "portfolio-edit", "4:3");
                        }
                      }}
                      className={`border-2 border-dashed p-6 text-center transition-all cursor-pointer ${
                        isDragActiveCaseAdd
                          ? "border-amber-500 bg-amber-50/50"
                          : caseEditUploadFile
                          ? "border-emerald-500 bg-emerald-50/20"
                          : "border-slate-300 hover:border-slate-400 bg-slate-50/50"
                      }`}
                      onClick={() => document.getElementById("case-edit-file-input")?.click()}
                    >
                      <input
                        id="case-edit-file-input"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            triggerImageCropper(e.target.files[0], "portfolio-edit", "4:3");
                          }
                        }}
                      />
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <Upload size={18} className={caseEditUploadFile ? "text-emerald-600 animate-bounce" : "text-slate-400"} />
                        <p className="text-xs font-bold text-slate-800">
                          {caseEditUploadFile ? "Nova imagem de substituição pendente" : "Arraste uma nova foto para substituir ou clique para escolher"}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {caseEditUploadFile ? `${caseEditUploadFile.name} (${(caseEditUploadFile.size / 1024 / 1024).toFixed(2)} MB)` : "Deixe vazio para manter a imagem do portfólio"}
                        </p>
                      </div>
                    </div>

                    {caseEditUploadFile && (
                      <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[10px] text-emerald-800 mt-1">
                        <span>Nova imagem carregará na publicação e substituirá o link antigo.</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCaseEditUploadFile(null);
                          }}
                          className="text-rose-600 hover:text-rose-800 font-bold"
                        >
                          Manter imagem antiga
                        </button>
                      </div>
                    )}

                    {!caseEditUploadFile && (
                      <div className="space-y-1 pt-1.5">
                        <span className="text-[9px] text-slate-400 font-mono block">OU ATUALIZAR URL DIRETAMENTE:</span>
                        <input
                          type="url"
                          placeholder="https://images.unsplash.com/photo-..."
                          value={editCaseForm.imageUrl}
                          onChange={(e) => setEditCaseForm({ ...editCaseForm, imageUrl: e.target.value })}
                          className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2 text-[11px] rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Descrição Detalhada do Caso
                    </label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Descreva as características técnicas, andamento e materiais..."
                      value={editCaseForm.description}
                      onChange={(e) => setEditCaseForm({ ...editCaseForm, description: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 leading-relaxed font-sans"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block font-mono">
                      Destaques e Diferenciais do Projeto (Separados por Vírgula)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Painel ripado, Ar condicionado VRF, fck=30Mpa"
                      value={editCaseForm.highlights}
                      onChange={(e) => setEditCaseForm({ ...editCaseForm, highlights: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-900 px-3 py-2.5 text-xs rounded-none focus:outline-none focus:ring-1 focus:ring-slate-900 text-slate-950"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingEditCase}
                    className="w-full bg-slate-900 hover:bg-slate-850 text-white text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-slate-400 mt-2"
                  >
                    {savingEditCase ? "Salvando Alterações estruturais..." : "Salvar Alterações do Estudo de Caso"}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Modal de Exclusão de Caso de Sucesso */}
        <AnimatePresence>
          {isDeleteCaseModalOpen && caseToDelete && (
            <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-[999] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white text-slate-800 rounded-none shadow-2xl overflow-hidden max-w-md w-full flex flex-col text-left border border-slate-300"
              >
                <div className="bg-slate-950 px-6 py-5 text-white flex justify-between items-center relative border-b border-rose-600/30">
                  <div>
                    <span className="text-[9px] font-mono uppercase tracking-[0.25em] text-rose-500 font-bold block mb-1">
                      Ação Irreversível
                    </span>
                    <h3 className="text-base font-serif tracking-wide uppercase font-bold flex items-center gap-2">
                      <Trash2 size={14} className="text-rose-500" />
                      Excluir Caso de Sucesso
                    </h3>
                  </div>
                  <button
                    onClick={() => {
                      setIsDeleteCaseModalOpen(false);
                      setCaseToDelete(null);
                      setDeleteCaseError(null);
                    }}
                    className="text-slate-400 hover:text-white hover:bg-slate-900 p-2 transition-all cursor-pointer rounded-none border border-transparent hover:border-slate-800"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  {deleteCaseError && (
                    <div className="bg-rose-50 border-l-4 border-rose-600 p-3.5 flex gap-3 text-rose-800 text-xs text-left">
                      <ShieldAlert size={18} className="flex-shrink-0 text-rose-600" />
                      <div>
                        <p className="font-bold">Erro ao excluir</p>
                        <p className="mt-0.5 leading-relaxed whitespace-pre-line">{deleteCaseError}</p>
                      </div>
                    </div>
                  )}

                  <div className="bg-amber-50 border-l-4 border-amber-500 p-4 text-amber-900 text-xs leading-relaxed space-y-2">
                    <p className="font-bold uppercase tracking-wider flex items-center gap-1.5 animate-pulse">
                      ⚠️ Atenção redobrada:
                    </p>
                    <p>
                      Tem certeza que deseja excluir este estudo de caso do portfólio? Esta ação removerá a publicação do site e apagará permanentemente os dados correspondentes do Supabase de forma irreversível.
                    </p>
                  </div>

                  <div className="border border-slate-200 p-4 bg-slate-50 space-y-2">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                      Caso de Sucesso Selecionado:
                    </p>
                    <h4 className="text-sm font-bold text-slate-800">{caseToDelete.title}</h4>
                    <div className="flex gap-4 text-xs text-slate-500 font-mono">
                      <span>ÁREA: {caseToDelete.area}</span>
                      <span>📍 {caseToDelete.location}</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsDeleteCaseModalOpen(false);
                        setCaseToDelete(null);
                        setDeleteCaseError(null);
                      }}
                      className="flex-1 border border-slate-300 hover:bg-slate-50 bg-white text-slate-700 text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none transition-all text-center cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      disabled={deletingCaseId !== null}
                      onClick={executeCaseDeletion}
                      className="flex-1 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold tracking-widest uppercase py-3.5 rounded-none shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-rose-400"
                    >
                      {deletingCaseId ? "Excluindo definitivo..." : "Sim, confirmar exclusão"}
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Global Client-side Image cropper & compressor */}
        {fileToCrop && (
          <ImageCropperModal
            isOpen={cropModalOpen}
            file={fileToCrop}
            defaultAspectRatio={cropDefaultAspect}
            onClose={() => {
              setCropModalOpen(false);
              setFileToCrop(null);
              setCropTarget(null);
            }}
            onConfirm={handleCroppedFileConfirm}
          />
        )}
      </div>
    </section>
  );
}
