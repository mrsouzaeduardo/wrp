// Site configurations for WRP Construtora
// Loads from localStorage with robust fallback defaults
export interface WRPConfig {
  phone: string;
  phoneFormatted: string;
  email: string;
  crea: string;
  whatsappMessage: string;
  cnpj: string;
  address: string;
  instagram: string;
}

const DEFAULT_CONFIG: WRPConfig = {
  phone: "5531996592438",
  phoneFormatted: "(31) 99659-2438",
  email: "wrpconstrutora@outlook.com.br",
  crea: "CREA-MG 181791/D",
  whatsappMessage: "Olá, gostaria de conversar sobre um projeto com a WRP Construtora",
  cnpj: "37.891.020/0001-44",
  address: "Minas Gerais, Brasil",
  instagram: "https://www.instagram.com/wrp_construtora/"
};

const STORAGE_KEY = "wrp_site_config";

export function getSiteConfig(): WRPConfig {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return DEFAULT_CONFIG;
  try {
    const parsed = JSON.parse(saved);
    return { ...DEFAULT_CONFIG, ...parsed };
  } catch (e) {
    console.error("Erro ao ler configurações personalizadas do site:", e);
    return DEFAULT_CONFIG;
  }
}

export function saveSiteConfig(newConfig: Partial<WRPConfig>): WRPConfig {
  const current = getSiteConfig();
  const updated = { ...current, ...newConfig };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  
  // Custom event to notify headers/footers about config shifts instantly
  window.dispatchEvent(new Event("wrp_config_updated"));
  return updated;
}
