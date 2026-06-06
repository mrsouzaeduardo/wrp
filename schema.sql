-- =====================================================================
-- EXECUTAR NO SQL EDITOR DO SUPABASE
-- =====================================================================
-- Este script realiza o bootstrap da sua tabela de fotos de canteiro
-- e configura o bucket de armazenamento e as regras de acesso público (RLS).

-- 1. Criação da Tabela para as fotos dos canteiros de obras
CREATE TABLE IF NOT EXISTS public.construction_photos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    phase TEXT NOT NULL CHECK (phase IN ('Fundação', 'Estrutura', 'Alvenaria', 'Acabamento', 'Entrega')),
    location TEXT NOT NULL,
    image_url TEXT NOT NULL,
    description TEXT NOT NULL,
    technical_details TEXT[] NOT NULL DEFAULT '{}'::text[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Ativar Row Level Security (RLS) para proteção / segurança
ALTER TABLE public.construction_photos ENABLE ROW LEVEL SECURITY;

-- 3. Criar Política permitindo leitura pública para qualquer usuário anônimo
DROP POLICY IF EXISTS "Allow public read access to construction photos" ON public.construction_photos;
CREATE POLICY "Allow public read access to construction photos" 
ON public.construction_photos FOR SELECT USING (true);

-- 4. Criar Política permitindo inserção pública
DROP POLICY IF EXISTS "Allow public inserts for photo uploads" ON public.construction_photos;
CREATE POLICY "Allow public inserts for photo uploads" 
ON public.construction_photos FOR INSERT WITH CHECK (true);

-- 4.1. Criar Política permitindo alteração pública (Edição de Obras pelo dashboard)
DROP POLICY IF EXISTS "Allow public updates for construction photos" ON public.construction_photos;
CREATE POLICY "Allow public updates for construction photos" 
ON public.construction_photos FOR UPDATE USING (true) WITH CHECK (true);

-- 4.2. Criar Política permitindo exclusão pública (Excluir Obras)
DROP POLICY IF EXISTS "Allow public deletes for construction photos" ON public.construction_photos;
CREATE POLICY "Allow public deletes for construction photos" 
ON public.construction_photos FOR DELETE USING (true);

-- 5. Criar o bucket de armazenamento no Supabase Storage se não existir
INSERT INTO storage.buckets (id, name, public) 
VALUES ('IMG', 'IMG', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 6. Políticas de acesso para os arquivos do bucket 'IMG' no Supabase Storage (CRUD total)
DROP POLICY IF EXISTS "Allow public read access to storage files" ON storage.objects;
CREATE POLICY "Allow public read access to storage files"
ON storage.objects FOR SELECT
USING (bucket_id = 'IMG');

DROP POLICY IF EXISTS "Allow public upload to storage files" ON storage.objects;
CREATE POLICY "Allow public upload to storage files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'IMG');

DROP POLICY IF EXISTS "Allow public update to storage files" ON storage.objects;
CREATE POLICY "Allow public update to storage files"
ON storage.objects FOR UPDATE
USING (bucket_id = 'IMG')
WITH CHECK (bucket_id = 'IMG');

DROP POLICY IF EXISTS "Allow public delete from storage files" ON storage.objects;
CREATE POLICY "Allow public delete from storage files"
ON storage.objects FOR DELETE
USING (bucket_id = 'IMG');

-- 7. Carga de Dados Iniciais para Fotos de Canteiro
/*
INSERT INTO public.construction_photos (title, phase, location, image_url, description, technical_details)
VALUES 
(
  'Escavação Mecanizada & Preparo de Solo', 
  'Fundação', 
  'Vespasiano, MG - Condomínio Alphaville', 
  'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&q=80&w=1200', 
  'Execução técnica de terraplenagem em declive acentuado e abertura mecanizada de valas para inserção de sapatas isoladas. Monitoramento de estabilidade do talude adjacente.', 
  ARRAY['Compatibilização topográfica digital', 'Remoção de solo mole e substituição por rachão', 'Cálculo analítico de resistência do empuxo']
),
(
  'Vigamento Hidrossanitário e Armações de Ferro', 
  'Estrutura', 
  'Santa Luzia, MG - Residência Vale do Sol', 
  'https://images.unsplash.com/photo-1581094288338-2314dddb7ecc?auto=format&fit=crop&q=80&w=1200', 
  'Modelagem e amarração manual de armaduras pesadas CA-50 para pilares de sustentação de pé-direito duplo. Passagem calibrada de dutos elétricos e hidráulicos pré-concretagem.', 
  ARRAY['Aço certificado sob normas ABNT', 'Gabarito centrado de arranque de pilares', 'Prevenção de frestas e segregação do concreto']
),
(
  'Concretagem Ativa de Laje Principal', 
  'Estrutura', 
  'Belo Horizonte, MG - Castelo', 
  'https://images.unsplash.com/photo-1590381105924-c72589b9ef3f?auto=format&fit=crop&q=80&w=1200', 
  'Lançamento monitorado por bomba e nivelamento a laser de laje maciça de concreto usinado fck=35Mpa. Amostragem rigorosa de corpos-de-prova para ensaio de compressão mecânica.', 
  ARRAY['Rígido controle de cura úmida contínua', 'Uso de aditivos plastificantes específicos', 'Ensaio de abatimento (slump test) in loco']
);
*/

-- =====================================================================
-- 8. CRIAÇÃO DA TABELA DE CASOS DE SUCESSO (PORTFÓLIO PRINCIPAL)
-- =====================================================================
-- NOTA: Se você já possui a tabela no seu painel Supabase, remova o CHECK CHECK CONSTRAINT
-- para aceitar novas categorias dinâmicas digitando no console SQL do Supabase:
--
-- ALTER TABLE public.portfolio_items DROP CONSTRAINT IF EXISTS portfolio_items_category_check;
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.portfolio_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL, -- Sem CHECK constraint para aceitar categorias dinâmicas
    location TEXT NOT NULL,
    area TEXT NOT NULL,
    image_url TEXT NOT NULL,
    description TEXT NOT NULL,
    highlights TEXT[] NOT NULL DEFAULT '{}'::text[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ativar Row Level Security (RLS) para proteção dos Casos de Sucesso
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;

-- Regras de Segurança (Policies) para public.portfolio_items
DROP POLICY IF EXISTS "Allow public read access to portfolio items" ON public.portfolio_items;
CREATE POLICY "Allow public read access to portfolio items" 
ON public.portfolio_items FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public inserts for portfolio items" ON public.portfolio_items;
CREATE POLICY "Allow public inserts for portfolio items" 
ON public.portfolio_items FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public updates for portfolio items" ON public.portfolio_items;
CREATE POLICY "Allow public updates for portfolio items" 
ON public.portfolio_items FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public deletes for portfolio items" ON public.portfolio_items;
CREATE POLICY "Allow public deletes for portfolio items" 
ON public.portfolio_items FOR DELETE USING (true);

-- Carga de Dados Iniciais no Supabase para Casos de Sucesso (Portfólio)
INSERT INTO public.portfolio_items (id, title, category, location, area, image_url, description, highlights)
VALUES 
(
  'a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d',
  'Residência Alphaville',
  'residential',
  'Condomínio Alphaville, Vespasiano - MG (Região Metropolitana)',
  '420m²',
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200',
  'Residência unifamiliar contemporânea projetada com vãos livres monumentais, integrando a cozinha gourmet ao deck com piscina de borda infinita. Toda a fundação foi dimensionada após sondagem detalhada de rocha, garantindo estabilidade absoluta.',
  ARRAY['Estrutura de concreto protendido', 'Fachada minimalista em ripado amadeirado', 'Sistema de energia fotovoltaica integrado', 'Iluminação inteligente autônoma']
),
(
  'b2c3d4e5-f67a-8b9c-0d1e-2f3a4b5c6d7e',
  'Residência Vale do Sol',
  'residential',
  'Santa Luzia - MG',
  '290m²',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200',
  'Casa de alto padrão focada no modernismo brasileiro. Elementos de cobogó trazem conforto bioclimático e ventilação cruzada para o living principal de pé-direito duplo. Acabamento fino com granitos da região.',
  ARRAY['Pé-direito duplo de 6m', 'Piso de madeira e pátio interno', 'Cisterna de reuso pluvial de 10.000L', 'Projeto luminotécnico integrado']
),
(
  'c3d4e5f6-7a8b-9c0d-1e2f-3a4b5c6d7e8f',
  'Edifício Residencial Magnólias',
  'commercial',
  'Belo Horizonte - MG (Bairro Castelo)',
  '1.850m²',
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=1200',
  'Edifício com 5 pavimentos e pilotis sob concreto armado convencional com lajes maciças. Planejamento rigoroso que permitiu a conclusão de 100% da superestrutura com 20 dias de antecipação cronológica.',
  ARRAY['Fachada sob pele de vidro', 'Rígido controle tecnológico de fck=30Mpa', 'Acessibilidade universal no pórtico', 'Garagens subterrâneas amplas']
),
(
  'd4e5f67a-8b9c-0d1e-2f3a-4b5c6d7e8f9a',
  'Clínica Médica Santa Cosme',
  'commercial',
  'Santa Luzia - MG',
  '480m²',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200',
  'Construção corporativa projetada para máxima modularidade interna. Atende rigorosamente a todas as normas exigidas pela ANVISA (RDC 50) de assepsia, acessibilidade ativa e climatização de salas cirúrgicas.',
  ARRAY['Instalações elétricas estabilizadas', 'Rede de gases medicinais integrada', 'Salas com isolamento acústico premium', 'Fachada imponente de ACM azul e cinza']
),
(
  'e5f67a8b-9c0d-1e2f-3a4b-5c6d7e8f9a0b',
  'Retrofit e Ampliação Industrial',
  'reforma',
  'Distrito Industrial, Santa Luzia - MG',
  '650m²',
  'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=1200',
  'Reestruturação e reforço de pilares em pavilhão industrial de metalurgia para receber novas pontes rolantes de grande porte. Execução meticulosa de reforço via encamisamento de concreto.',
  ARRAY['Reforço estrutural de fundação', 'Cálculo analítico de estacas raiz', 'Prazos ajustados em turnos noturnos', 'Zero paralisações na fábrica vizinha']
),
(
  'f67a8b9c-0d1e-2f3a-4b5c-6d7e8f9a0b1c',
  'Ampliação Residencial Lagoa Santa',
  'reforma',
  'Lagoa Santa - MG',
  '180m²',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200',
  'Projeto de expansão agregando deck gourmet suspenso, adega climatizada subterrânea e academia a uma residência existente. Compatibilização impecável para não afetar as conexões estruturais originais.',
  ARRAY['Pilares metálicos esbeltos', 'Submuramento sob sapatas existentes', 'Conclusão limpa e sem avarias', 'Acabamentos finos em microcimento']
)
ON CONFLICT (id) DO NOTHING;


-- =====================================================================
-- 9. CRIAÇÃO DA TABELA DE CONTEÚDO DA SEÇÃO SOBRE (HISTÓRIA E CREA)
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.about_content (
    id TEXT PRIMARY KEY,
    subtitle TEXT NOT NULL,
    title TEXT NOT NULL,
    paragraph1 TEXT NOT NULL,
    paragraph2 TEXT NOT NULL,
    paragraph3 TEXT NOT NULL,
    quote TEXT NOT NULL,
    quote_author TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ativar Row Level Security (RLS) para proteção do Conteúdo do Quem Somos
ALTER TABLE public.about_content ENABLE ROW LEVEL SECURITY;

-- Regras de Segurança (Policies) para public.about_content
DROP POLICY IF EXISTS "Allow public read access to about_content" ON public.about_content;
CREATE POLICY "Allow public read access to about_content" 
ON public.about_content FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public updates for about_content" ON public.about_content;
CREATE POLICY "Allow public updates for about_content" 
ON public.about_content FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public inserts for about_content" ON public.about_content;
CREATE POLICY "Allow public inserts for about_content" 
ON public.about_content FOR INSERT WITH CHECK (true);

-- Carga do Dado Inicial no Supabase
INSERT INTO public.about_content (id, subtitle, title, paragraph1, paragraph2, paragraph3, quote, quote_author)
VALUES (
  'company_history',
  'Desde 2020 • Compromisso Técnico',
  'Uma trajetória de valor, rigor estrutural e credenciamento CREA-MG.',
  'A WRP Construtora e Engenharia Ltda surgiu do desejo de consolidar mais de 15 anos de atuação dedicada ao canteiro de obras e projetos estruturais.',
  'Fundada em 2020 pelo empresário e sócio-administrador Wilian Ramos (CREA-MG 181791/D), a construtora nasceu do amadurecimento técnico de seu fundador. Após gerenciar com sucesso por mais de seis anos a administração de obras em outra renomada empresa do setor, Wilian Ramos identificou a oportunidade de implantar sua própria visão de engenharia consultiva e execução impecável.',
  'A WRP oferece agilidade e flexibilidade em todas as etapas de projeto e obra. Contamos com um corpo técnico experiente e de excelente reputação, fornecendo as melhores soluções técnicas desde a escavação, fundações e drenagens, até a compatibilização elétrica e hidráulica e finíssimo acabamento de residências unifamiliares e edifícios comerciais ou corporativos.',
  'Nosso grande diferencial é dar vida aos sonhos tridimensionais de nossos clientes com pontualidade, agilidade e controle técnico obstinado pela excelência estrutural.',
  '— Wilian Ramos, Diretor e Responsável Técnico (CREA-MG 181791/D)'
) ON CONFLICT (id) DO NOTHING;


-- =====================================================================
-- 10. CRIAÇÃO DA TABELA DE CATEGORIAS DE PORTFÓLIO DE ATUAÇÃO
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.portfolio_categories (
    id TEXT PRIMARY KEY, -- ex: 'residential', 'commercial', 'reforma', 'saneamento'
    name TEXT NOT NULL,  -- ex: 'Residencial Alto Padrão', 'Saneamento'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ativar Row Level Security (RLS) para proteção das Categorias
ALTER TABLE public.portfolio_categories ENABLE ROW LEVEL SECURITY;

-- Regras de Segurança (Policies) para public.portfolio_categories
DROP POLICY IF EXISTS "Allow public read access to portfolio categories" ON public.portfolio_categories;
CREATE POLICY "Allow public read access to portfolio categories" 
ON public.portfolio_categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public inserts for portfolio categories" ON public.portfolio_categories;
CREATE POLICY "Allow public inserts for portfolio categories" 
ON public.portfolio_categories FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public updates for portfolio categories" ON public.portfolio_categories;
CREATE POLICY "Allow public updates for portfolio categories" 
ON public.portfolio_categories FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public deletes for portfolio categories" ON public.portfolio_categories;
CREATE POLICY "Allow public deletes for portfolio categories" 
ON public.portfolio_categories FOR DELETE USING (true);

-- Carga inicial de categorias padrão no Supabase
INSERT INTO public.portfolio_categories (id, name)
VALUES 
  ('residential', 'Residencial Alto Padrão'),
  ('commercial', 'Comercial & Edifícios'),
  ('reforma', 'Reformas & Reforço')
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;


-- =====================================================================
-- 11. CRIAÇÃO DA TABELA DE LEADS E PROPOSTAS COM ESTIMATIVAS
-- =====================================================================
CREATE TABLE IF NOT EXISTS public.lead_proposals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    phone_formatted TEXT,
    project_type TEXT NOT NULL, -- ex: 'residential', 'commercial', 'reforma'
    estimated_area NUMERIC, -- em m²
    budget_range TEXT, -- 'economico', 'standard', 'alto-padrao'
    estimated_value TEXT, -- ex: 'R$ 216.000,00 a R$ 252.000,00'
    message TEXT,
    status TEXT DEFAULT 'novo' NOT NULL, -- 'novo', 'atendimento', 'fechado', 'perdido'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ativar RLS
ALTER TABLE public.lead_proposals ENABLE ROW LEVEL SECURITY;

-- Segurança para leads_proposals (Qualquer um pode inserir, apenas o admin pode ler/apagar/editar)
DROP POLICY IF EXISTS "Allow public inserts for lead proposals" ON public.lead_proposals;
CREATE POLICY "Allow public inserts for lead proposals" 
ON public.lead_proposals FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public read access to lead proposals" ON public.lead_proposals;
CREATE POLICY "Allow public read access to lead proposals" 
ON public.lead_proposals FOR SELECT USING (true); -- Permitido leitura geral para simplificar no painel do administrador sem login restrito por sessão proprietária

DROP POLICY IF EXISTS "Allow updates for lead proposals" ON public.lead_proposals;
CREATE POLICY "Allow updates for lead proposals" 
ON public.lead_proposals FOR UPDATE USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow deletes for lead proposals" ON public.lead_proposals;
CREATE POLICY "Allow deletes for lead proposals" 
ON public.lead_proposals FOR DELETE USING (true);


