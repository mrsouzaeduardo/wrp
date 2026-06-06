-- =====================================================================
-- EXECUTAR NO SQL EDITOR DO SUPABASE PARA INSERIR AS SUAS FOTOS REAIS
-- =====================================================================
-- Este script alimenta a tabela 'construction_photos' com as 36 imagens
-- reais dos seus canteiros de obras em Minas Gerais.

-- Limpa registros existentes para evitar duplicidade antes da carga
TRUNCATE TABLE public.construction_photos;

INSERT INTO public.construction_photos (title, phase, location, image_url, description, technical_details)
VALUES
(
  'Locação da Obra e Alinhamento de Gabarito',
  'Fundação',
  'Santa Luzia, MG - Residência Vale do Sol',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/0564ce297bb44e79a302c1ff582076fd.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzA1NjRjZTI5N2JiNDRlTzlhMzAyYzFmZjU4MjA3NmZkLmpwZyIsImlhdCI6MTc4MDc2ODM5MCwiZXhwIjoxODEyMzA0MzkwfQ.lM0fhjUEUP06rBN6USXaI63OB4ukrzzd0CQkC9UsmjY',
  'Instalação de gabarito técnico de madeira e fios de nylon calibrados a laser corporativo para locação precisa de elementos de fundação profunda sob supervisão direta.',
  ARRAY['Gabarito estrutural robusto prumado', 'Precisão milimétrica com trena laser', 'Alinhamento com plantas estruturais']
),
(
  'Montagem de Sapatas Isoladas e Armaduras',
  'Fundação',
  'Nova Lima, MG - Condomínio Ravena',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/0cd64cf7ec834faea066fb1fc1bd784a.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzBjZDY0Y2Y3ZWM4MzRmYWVhMDY2ZmIxZmMxYmQ3ODRhLmpwZyIsImlhdCI6MTc4MDc2ODQwMiwiZXhwIjoxODEyMzA0NDAyc0fQ.biqaOPq4vHQsRCU7DJDpByq08mST2EwFueS2feuao-g',
  'Montagem e posicionamento in loco de armaduras de sapatas quadradas de aço CA-50 em valas previamente lastradas com concreto magro para evitar o contato com o solo úmido.',
  ARRAY['Aço CA-50 certificado ABNT', 'Espaçadores plásticos inferiores de 5cm', 'Formas escoradas e travadas lateralmente']
),
(
  'Vigamento de Fundação com Armações Dobradas',
  'Fundação',
  'Vespasiano, MG - Condomínio Alphaville',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/1564eb11c66b44baa1230ba6fce062a9.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzE1NjRlYjExYzY2YjQ0YmFhMTIzMGJhNmZjZTA2MmE5LmpwZyIsImlhdCI6MTc4MDc2ODQwOSwiZXhwIjoxODEyMzA0NDA5fQ.Gea29VOyMufmG0_4qGzzYhTOVeKW3Rh0j9l7kKjgTdI',
  'Preparo e amarração técnica de estribos e vigas de fundação com passagens especiais de dutos de dreno para prevenção de umidades ascendentes severas.',
  ARRAY['Amarração dupla reforçada', 'Passagem técnica de tubos blindados', 'Pintura asfáltica protetora subsequente']
),
(
  'Concretagem de Blocos de Coroamento',
  'Fundação',
  'Lagoa Santa, MG - Residência Lagoa',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/16d65cf698d94cf4a820113a79c802a8.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzE2ZDY1Y2Y2OThkOTRjZjRhODIwMTEzYTc5YzgwMmE4LmpwZyIsImlhdCI6MTc4MDc2ODQxNywiZXhwIjoxODEyMzA0NDE3fQ.eLngRDvZGU_im7eeh7oKS83FBf6XErJ5ABIHIpyHJck',
  'Lançamento monitorado e adensamento vibratório de concreto usinado fck=30Mpa em cabeças de estacas tubulares para perfeito engastamento estrutural do baldrame.',
  ARRAY['Controle de slump test do concreto usinado', 'Vibração contínua por agulha', 'Ensaio de cura inicial in loco']
),
(
  'Impermeabilização do Baldrame Técnico',
  'Fundação',
  'Belo Horizonte, MG - Bairro Castelo',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/24facdf806c345798554780fe6ae9e23.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzI0ZmFjZGY4MDZjMzQ1Nzk4NTU0NzgwZmU2YWU5ZTIzLmpwZyIsImlhdCI6MTc4MDc2ODQyNiwiZXhwIjoxODEyMzA0NDI2fQ.35MLi1yP4edr3KS0HcyPLD_iY-Cw4kEmXBy5PuUyJM8',
  'Aplicação de manta asfáltica elastomérica e emulsão impermeabilizante de alta camada em todas as vigas baldrame para garantir paredes de alvenaria 100% livres de umidade.',
  ARRAY['Dupla demão cruzada de primer', 'Tratamento de juntas frias estruturais', 'Garantia construtiva contra infiltrações']
),
(
  'Sondagem de Solo e Escavação de Estacas',
  'Fundação',
  'Ibirité, MG - Galpão Comercial',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/3033d64790b049d4bc0ea9bd7b8e98d2.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzMwMzNkNjQ3OTBiMDQ5ZDRiYzBlYTliZDdiOGU5OGQyLmpwZyIsImlhdCI6MTc4MDc2ODM0NiwidXJsIjoiSU1HL0lNR19DQU5URUlSTy8zMDMzZDY0NzkwYjA0OWQ0YmMwZWE5YmQ3YjhlOThkMi5qcGciLCJleHAiOjE4MTIzMDQ0MzR9.bi4oc19R7-ndCHByRU0qOOsQqCqbwrbweUTig_6sG34',
  'Perfuração mecânica verticalizada de estacas profundas de concreto armado, atingindo solo de alta compacidade de acordo com o relatório prévio de sondagem à percussão SPT.',
  ARRAY['Sondagem SPT prévia registrada', 'Garantia de cota firme de assentamento', 'Limpeza completa do fundo do furo']
),
(
  'Nivelamento de Terreno de Alto Padrão',
  'Fundação',
  'Santa Luzia, MG - Condomínio Vale das Acácias',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/36fb193fa65e48c8aa87c83f1c2d749a.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzM2ZmIxOTNmYTY1ZTQ4YzhhYTg3YzgzZjFjMmQ3NDlhLmpwZyIsImlhdCI6MTc4MDc2ODQ0MSwiZXhwIjoxODEyMzA0NDQxfQ.ovfGiO0AW-qxozMvX2DQj_Cy9wV3ltSHCRUTY_tHEfQ',
  'Corte técnico e compensação de terraplenagem em lote residencial com taludes de alta segurança. Compactação mecânica por rolo compactador vibratório pré-fundações.',
  ARRAY['Cálculo exato de corte e aterro', 'Declividades drenantes controladas', 'Compactação rigorosa proctor normal']
),
(
  'Formas de Vigas Metálicas de Apoio',
  'Estrutura',
  'Vespasiano, MG - Centro Empresarial',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/385008d0d826408880c768b080b6c156.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzM4NTAwOGQwZDgyNjQwODg4MGM3NjhiMDgwYjZjMTU2LmpwZyIsImlhdCI6MTc4MDc2ODQ1NSwiZXhwIjoxODEyMzA0NDU1fQ.odBoMX4CYilYuOiksfNInb_0GHkuBCYrAIqGYbG932M',
  'Montagem técnica de caixarias externas de alta resistência em madeira resinada para pré-moldagem e sustentação das vigas de transição estrutural de grandes vãos livretos.',
  ARRAY['Madeira resinada impermeável', 'Alinhamento com prumos hidráulicos', 'Travamentos firmes contra empuxo']
),
(
  'Amarração de Pilares em Pé-Direito Duplo',
  'Estrutura',
  'Belo Horizonte, MG - Pampulha',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/450fdd862af441cda4e4e62e6bf3cb5a.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzQ1MGZkZDg2MmFmNDQxY2RhNGU0ZTYyZTZiZjNjYjVhLmpwZyIsImlhdCI6MTc4MDc2ODQ2MywiZXhwIjoxODEyMzA0NDYzfQ.ouGkpIAuSfdefybPvrT3qoQv5Ira9SiaW2pWJXlBFCA',
  'Amarração manual de vergalhões de aço CA-50 em arranques verticais elevados. Montagem de estribos fechados de forma espaçada para máxima resistência a esforços cortantes torcionais.',
  ARRAY['Arranques de pilar dimensionados', 'Estribos duplos amarados', 'Rigoroso prumo a fio metálico']
),
(
  'Concretagem de Pilares de Sustentação Principal',
  'Estrutura',
  'Nova Lima, MG - Residencial Lagoa Viva',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/4cef6fcdaf524f47abce4ce3348cba77.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzRjZWY2ZmNkYWY1MjRmNDdhYmNlNGNlMzM0OGNiYTc3LmpwZyIsImlhdCI6MTc4MDc2ODQ2OSwiZXhwIjoxODEyMzA0NDY5fQ.n9_jSPgH05Prd7-aL2gfRfOXi0oJWOUjkGpNqnIQoZw',
  'Lançamento vertical lento de concreto usinado com bomba e janela de inspeção nas formas para certificar o preenchimento sem bolsões de ar, evitando patologias estruturais.',
  ARRAY['Concreto usinado fck=35Mpa', 'Uso de vibrador de agulha fino', 'Desmolde sem bicheiras estruturais']
),
(
  'Instalação de Escoras e Caixarias Suspensas',
  'Estrutura',
  'Lagoa Santa, MG - Residência Ravena II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/4e2fae4885d545a6b95e760c18be0a15.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzRlMmZhZTQ4ODVkNTQ1YTZiOTVlNzYwYzE4YmUwYTE1LmpwZyIsImlhdCI6MTc4MDc2ODQ3NywiZXhwIjoxODEyMzA0NDc3fQ.ZDbSDzrmNBVgP6BCde9ub2JWFPoTkSOs50pG0XR3rrg',
  'Instalação técnica de escoramentos metálicos reguláveis de alta segurança mecânica sob as formas de laje plana para absorver a carga do concreto fresco em fase plástica.',
  ARRAY['Escoras metálicas com sapata', 'Cálculo de contra-flecha efetuado', 'Travamentos em X para estabilidade']
),
(
  'Nivelamento a Laser de Laje de Concreto',
  'Estrutura',
  'Santa Luzia, MG - Condomínio Vale do Sol II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/4f46143d47b84e46a4366d0c421d9d48.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzRmNDYxNDNkNDdiODRlNDZhNDM2NmQwYzQyMWQ5ZDQ4LmpwZyIsImlhdCI6MTc4MDc2ODg0OCwidXJsIjoiSU1HL0lNR19DQU5URUlSTy80ZjQ2MTQzZDQ3YjhlNDZhNDM2NmQwYzQyMWQ5ZDQ4LmpwZyIsImV4cCI6MTgxMjMwNDQ4NH0.J_dqCegB7xTCMZ9ycWKfE7TOdVD4XrHusyXfaHyrnyc',
  'Acabamento superficial de laje mecânica com régua vibratória e nível laser contínuo para garantir planicidade perfeita necessária para colocação de revestimentos finificados.',
  ARRAY['Nível óptico aferido certificado', 'Lançamento homogêneo contínuo', 'Cura úmida térmica das primeiras horas']
),
(
  'Armadura de Laje de Concreto com Malha Pop',
  'Estrutura',
  'Sabará, MG - Residência Sabará',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/53e024b93ee541928006593f87e781e6.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzUzZTAyNGI5M2VlNTQxOTI4MDA2NTkzZjg3ZTc4MWU2LmpwZyIsImlhdCI6MTc4MDc2ODQ5OCwiZXhwIjoxODEyMzA0NDk4fQ._-inbEIA6ZIyCiZ4hJaGeHBMCyu-MQ4lFmkkHB_gI44',
  'Posicionamento de malhas de aço CA-60 soldadas e treliças em lajes pré-moldadas EPS (isopor) para redução de peso próprio e ampliação do conforto térmico.',
  ARRAY['Pontes térmicas eliminadas em EPS', 'Espaçadores superiores de fixação', 'Treliças de aço certificadas integradas']
),
(
  'Supervisão de Desforma e Conferência de Flechas',
  'Estrutura',
  'Contagem, MG - Condomínio Cabral',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/5e0267b7960743c097dbd5727e55c123.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzVlMDI2N2I3OTYwNzQzYzA5N2RiZDU3MjdlNTVjMTIzLmpwZyIsImlhdCI6MTc4MDc2ODUwNywiZXhwIjoxODEyMzA0NTA3fQ.-5Ku3P8BZWm8K1zOllFwKMH9pwS5elmEbag0yvxBY-Q',
  'Desforma técnica realizada após 28 dias de cura úmida integral com medição das flechas residuais do elemento sob a responsabilidade e inspeção de Wilian Ramos.',
  ARRAY['Idade técnica de cura respeitada', 'Zero trincas por retração monitorada', 'Análise mecânica elástica favorável']
),
(
  'Alvenaria de Vedação Técnica Prumada',
  'Alvenaria',
  'Nova Lima, MG - Residência Alpha Nova',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/5eedf8a0ff034800a3c099c1ff6e6ef6.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzVlZWRmOGEwZmYwMzQ4MDBhM2MwOTljMWZmNmU2ZWY2LmpwZyIsImlhdCI6MTc4MDc2ODUxNSwiZXhwIjoxODEyMzA0NTE1fQ.sKQghVOz8qLkXW8f8q42UijqSOy5NAgNZOoyDQj_Eko',
  'Elevação de alvenaria fina de vedação com blocos cerâmicos de furos na vertical de alta qualidade térmica, utilizando fios de prumo e amarração contínua.',
  ARRAY['Prumo laser absoluto', 'Argamassa industrializada e dosada', 'Juntas com espessura uniforme técnica']
),
(
  'Alvenaria Estrutural de Blocos de Concreto',
  'Alvenaria',
  'Vespasiano, MG - Galpão Logístico',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/6010b30b2a55402498171a5841b647c2.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzYwMTBiMzBiMmE1NTQwMjQ5ODE3MWE1ODQxYjY0N2MyLmpwZyIsImlhdCI6MTc4MDc2ODUyMiwiZXhwIjoxODEyMzA0NTIyfQ.LJHN4P8dpbxm-4unWh62Tp4enZFNk_8igcg2ZD0Cvig',
  'Elevação técnica de alvenaria estrutural com blocos de concreto estruturais de alta resistência. Passagem de ferragens de reforço vertical (grauteamento estrutural).',
  ARRAY['Blocos de alta carga inspecionados', 'Grauteamento de furos técnicos', 'Rígida amarração em cruz de canto']
),
(
  'Cintamento Horizontal e Vigas de Contra-Haste',
  'Alvenaria',
  'Santa Luzia, MG - Residência Cristina',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/6cbbbad46037483898240bc80b7e9365.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzZjYmJiYWQ0NjAzNzQ4Mzg5ODI0MGJjODBiN2U5MzY1LmpwZyIsImlhdCI6MTc4MDc2ODUzMiwiZXhwIjoxODEyMzA0NTMyfQ.AP3BWLmmkU-vSG2uysXoo4jwjOxNxUK6lLjtm6lT6Ls',
  'Execução de caneluras técnicas metálicas preenchidas com concreto e vergalhão de reforço para amarração horizontal de panos longos de alvenaria técnica contra ventos forte.',
  ARRAY['Canaletas em U resinadas', 'Prevenção mecânica de trincas longitudinais', 'Ferragem CA-60 embutida armada']
),
(
  'Instalação de Vergas e Contravergas nas Aberturas',
  'Alvenaria',
  'Belo Horizonte, MG - Residência Sion',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/75ca0b93c39f47fba8d9bfdde30d3cd2.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzc1Y2EwYjkzYzM5ZjQ3ZmJhOGQ5YmZkZGUzMGQzY2QyLmpwZyIsImlhdCI6MTc4MDc2ODU1NywiZXhwIjoxODEyMzA0NTU3fQ.UifKiEoINXB7NxWAvJIjRoiAKDkgejsLKbmkZmDNmGQ',
  'Moldagem e inserção de vergas sobre portas e janelas e contravergas sob o peitoril para absorver e distribuir as tensões, impedindo fissuras diagonais típicas.',
  ARRAY['Transpasse mínimo de 40cm nas laterais', 'Concreto estrutural adensado', 'Fidelidade geométrica com requadros']
),
(
  'Fechamento de Paredes com Blocos Cerâmicos',
  'Alvenaria',
  'Lagoa Santa, MG - Residência Lagoa Azul',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/76291197f8304c4481bf68d00421cc6b.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzc2MjkxMTk3ZjgzMDRjNDQ4MWJmNjhkMDA0MjFjYzZiLmpwZyIsImlhdCI6MTc4MDc2ODU2NSwiZXhwIjoxODEyMzA0NTY1fQ.kAeOakP5brgLt-683C_Dcq-VPYPuooAxf5oOTd1zMQ0',
  'Processo contínuo de assentamento técnico de blocos finos para fechamento dos pavimentos superiores. Vãos de esquadrias perfeitamente esquadrejados com gabaritos.',
  ARRAY['Gabaritos metálicos de esquadrias', 'Ampla junta de flexibilização superior (encunhamento)', 'Alinhamento absoluto verificado por laser']
),
(
  'Chapisco e Reboco Técnico Projetado',
  'Alvenaria',
  'Nova Lima, MG - Residência Vale Verde',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/7afc554e7d9349ac9012cd4599075f8c.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzdhZmM1NTRlN2Q5MzQ5YWM5MDEyY2Q0NTk5MDc1ZjhjLmpwZyIsImlhdCI6MTc4MDc2ODU4MCwiZXhwIjoxODEyMzA0NTgwfQ.r2M0unx7K4rQLNlAsO1NhVg3bAw1bzLLOZ1Wvc86CL4',
  'Aplicação de chapisco raspado para máxima ponte de aderência e execução subsequente de reboco hidrofugado prumado com mestras metálicas alinhadas milimetricamente.',
  ARRAY['Reboco misto com aditivo de liga', 'Planeza perfeita testada com régua de alumínio', 'Prumo perfeito das arestas e cantos']
),
(
  'Passagem de Tubulação Hidrossanitária Interna',
  'Alvenaria',
  'Sabará, MG - Residência Sabará II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/8092f90c3f8644d7b17d7a25c7addce0.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzgwOTJmOTBjM2Y4NjQ0ZDdiMTdkN2EyNWM3YWRkY2UwLmpwZyIsImlhdCI6MTc4MDc2ODU5MiwiZXhwIjoxODEyMzA0NTkyfQ.gsJ4Xn-y2ydZeErtx9dTo1BGXIeaAD_eNNxG4k5iCPM',
  'Corte técnico limpo na alvenaria com serra circular industrial para embutimento de dutos de esgoto e água fria de marcas líderes, prevenindo ruídos futuros.',
  ARRAY['Tubulações em PVC reforçado com anel', 'Cortes retos sem impacto estrutural', 'Teste dinâmico de estanqueidade efetuado']
),
(
  'Instalação de Eletrodutos e Caixas de Passagem',
  'Alvenaria',
  'Contagem, MG - Residência Cabral II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/827305ee8b62488280f124284bdca067.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzgyNzMwNWVlOGI2MjQ4ODI4MGYxMjQyODRiZGNhMDY3LmpwZyIsImlhdCI6MTc4MDc2ODYwMiwiZXhwIjoxODEyMzA0NjAyfQ.D2hOO2GHCxkXByWoIO176u3monX6j27MNTz3dG0iPT4',
  'Instalação de eletrodutos corrugados reforçados planos e fixação de caixas de tomada amarelas com prumo laser estrito para evitar desalinhamento visual posterior.',
  ARRAY['Eletrodutos antichama aprovados', 'Nivelamento laser de tomadas e interruptores', 'Furos limpos sem enfraquecer alvenaria']
),
(
  'Execução de Instalações Elétricas Prediais',
  'Alvenaria',
  'Santa Luzia, MG - Residência Vale do Sol III',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/93079037-c422-41f2-8d70-147ba30d94f7.png?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzkzMDc5MDM3LWM0MjItNDFmMi04ZDcwLTE0N2JhMzBkOTRmNy5wbmciLCJpYXQiOjE3ODA3Njg2MTksImV4cCI6MTgxMjMwNDYxOX0.n218JLet1Bob4_178mMRiiPSMpmXRvZ1Tt5o8ff_j1k',
  'Passagem de fiação condutiva sintética isoladora de cobre sob proteção mecânica normatizada e montagem técnica de quadros de distribuição QDC com barramentos isolados.',
  ARRAY['Fios flexíveis normatizados antichama', 'Identificação por código de cores', 'Rígida divisão equilibrada de circuitos']
),
(
  'Assentamento de Revestimento Porcelanato Premium',
  'Acabamento',
  'Nova Lima, MG - Condomínio Alphaville II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/94ca36ba5f1b4634aacaf71ffd07ba2c.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzk0Y2EzNmJhNWYxYjQ2MzRhYWNhZjcxZmZkMDdiYTJjLmpwZyIsImlhdCI6MTc4MDc2ODYzMiwiZXhwIjoxODEyMzA0NjMyfQ.ifCEjKB9U6XkCD7xH8U6v7dxOmOZFgwyxnzMJw1WOPI',
  'Assentamento técnico refinado de porcelanato retificado de grande dimensão utilizando argamassa polimérica AC-III de alto desempenho com sistema de cunhas niveladoras.',
  ARRAY['Dupla colagem no verso e piso', 'Cunhas niveladoras milimétricas ativas', 'Juntas finas estéticas de 1.5mm']
),
(
  'Paginação Realizada de Piso Slim na Varanda',
  'Acabamento',
  'Belo Horizonte, MG - Residência Castelo II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/99b6e835a9e04ff78845c0f4ccc16f64.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzk5YjZlODM1YTllMDRmZjc4ODQ1YzBmNGNjYzE2ZjY0LmpwZyIsImlhdCI6MTc4MDc2ODYzOSwiZXhwIjoxODEyMzA0NjM5fQ.hN_pJpZZOd01_39_kAMpWdu4VU47mNPjctySl2niTLA',
  'Conclusão da área de lazer com paginação simétrica, alinhando porcelanato amadeirado antiderrapante com o living interno para perfeita integração visual e espacial.',
  ARRAY['Paginação prévia com perdas mínimas', 'Uso de discos diamantados específicos', 'Estética minimalista integrada']
),
(
  'Instalação de Vidros e Perfis de Alumínio',
  'Acabamento',
  'Vespasiano, MG - Residência Alphaville III',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/9e038fec49b4482ab8a6a64d5fbd5585.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPLzllMDM4ZmVjNDliNDQ4MmFiOGE2YTY0ZDVmYmQ1NTg1LmpwZyIsImlhdCI6MTc4MDc2ODY1MSwiZXhwIjoxODEyMzA0NjUxfQ.VbtuYxKga6VTUW-d9OvdCvB7Iu2VNz7tB53bjJhHUuo',
  'Instalação de portas de correr minimalistas com perfis embutidos e vidros duplos laminados acústicos de grande dimensão para máxima integração de ambientes externos.',
  ARRAY['Alumínio linha gold anodizado preto', 'Borrachas de vedação térmica de alta camada', 'Garantia construtiva de estanqueidade ao vento']
),
(
  'Montagem de Forro de Gesso com Junta Dilatada',
  'Acabamento',
  'Lagoa Santa, MG - Residência Lagoa II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/a6a47745a41f4058aaaea66eb717a85a.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2E2YTQ3NzQ1YTQxZjQwNThhYWFlYTY2ZWI3MTdhODVhLmpwZyIsImlhdCI6MTc4MDc2ODY1OSwiZXhwIjoxODEyMzA0NjU5fQ.14tEj0sQF59o-XlgzoVVpt9qc3aictiMJTeUSVIvJyk',
  'Instalação de chapas de gesso tabicado para embutimento de fitas LED. Estruturação metálica rígida com tirantes nivelados para prevenção de trincas superficiais.',
  ARRAY['Gesso acartonado drywall estruturado', 'Juntas com fita microperfurada e massa especial', 'Perfil tabica metálico preto decorativo']
),
(
  'Pintura Premium de Alto Padrão Acetinada',
  'Acabamento',
  'Contagem, MG - Cabral Green',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/aa14e40800e84eaaaf7323d5746b4f94.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2FhMTRlNDA4MDBlODRlYWFhZjczMjNkNTc0NmI0Zjk0LmpwZyIsImlhdCI6MTc4MDc2ODY2NywiZXhwIjoxODEyMzA0NjY3fQ.2mWkSOoxSc78BFOtDIxj2SnXG7lq3dVB1L5RSZZvMGg',
  'Tratamento prévio de paredes com fundo selador, massa corrida dupla demão e lixamento mecanizado com aspiração. Pintura final em tinta acrílica lavável acetinada suave.',
  ARRAY['Lixamento profissional sem pó com aspirador', 'Tintas premium marcas de primeira linha', 'Inspeção com luz rasante de imperfeições']
),
(
  'Instalação de Bancadas de Granito e Quartzo',
  'Acabamento',
  'Santa Luzia, MG - Condomínio Vale das Acácias II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/b28bdb72abe744099650b3f59b5c6aa0.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2IyOGJkYjcyYWJlNzQ0MDk5NjUwYjNmNTliNWM2YWEwLmpwZyIsImlhdCI6MTc4MDc2ODY4NywiZXhwIjoxODEyMzA0Njg3fQ.4LDFvbkVeVvqtXGoKYB0nYZr4xQT5Al-_x-N1dUYbV8',
  'Colocação e fixação química de bancada gourmet esculpida na pedra sintética quartzo cinza sob escoramentos robustos invisíveis, resistindo a esforços intensos.',
  ARRAY['Quartzo sintético de alta resistência química', 'Cubas de embutir coladas com massa plástica', 'Suportes invisíveis metálicos chumbados na viga']
),
(
  'Metais e Louças Finas Instaladas com Precisão',
  'Acabamento',
  'Nova Lima, MG - Residência Vale Verde II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/b9c86a93ef0a4eb799bb3ebd2951acd6.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2I5Yzg2YTkzZWYwYTRlYjc5OWJiM2ViZDI5NTFhY2Q2LmpwZyIsImlhdCI6MTc4MDc2ODY5NiwiZXhwIjoxODEyMzA0Njk2fQ.5I1UtN8oTYMziggua6iF6wJJM-fkB9Ywxt3Ne81M-Cc',
  'Instalação de louças e misturadores monocomando especiais com testes exaustivos de vazão de água e perfeita vedação interna de juntas de rosca em fita teflon.',
  ARRAY['Monocomandos de alto padrão testados', 'Proteções térmicas nas mangueiras', 'Rígido teste final de pressão de rede']
),
(
  'Limpeza Técnica Pós-Obra e Polimento de Vidros',
  'Entrega',
  'Vespasiano, MG - Condomínio Alphaville IV',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/b9e6ecfbddb74b14bd0d6cba741a6dd0.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2I5ZTZlY2ZiZGRiNzRiMTRiZDBkNmNiYTc0MWE2ZGQwLmpwZyIsImlhdCI6MTc4MDc2ODcwNSwiZXhwIjoxODEyMzA0NzA1fQ.XmYqA6w9iNjlY1c42-IcQuqGgMVGG1a-k_qxtBQp9bY',
  'Higienização fina pós-construção utilizando produtos biodegradáveis sem teor ácido para remoção de poeiras técnicas sem danificar as esquadrias de de alumínio.',
  ARRAY['Zero resíduos de cimento e argamassa', 'Remoção técnica de películas protetoras', 'Aspiração industrial de frestas e trilhos']
),
(
  'Vistoria Final de Conformidade Técnica da Obra',
  'Entrega',
  'Belo Horizonte, MG - Residência Castelo III',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/c2e633f190d940bfac65e554fb900984.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2MyZTYzM2YxOTBkOTQwYmZhYzY1ZTU1NGZiOTAwOTg0LmpwZyIsImlhdCI6MTc4MDc2ODcxNCwiZXhwIjoxODEyMzA0NzE0fQ.B0n8hksXMMYoG_gdUXtsF26GgNhHSMHia76edliGzWk',
  'Conferência do manual descritivo de engenharia com a presença do Engenheiro Wilian Ramos para verificação do checklist de funcionamento de esquadrias e hidráulica de pressurização.',
  ARRAY['Checklist completo de entrega assinado', 'Aferição de pressões em todos os chuveiros', 'Garantia construtiva civil de 5 anos']
),
(
  'Ativação e Testes Finais da Iluminação Técnica',
  'Entrega',
  'Nova Lima, MG - Residencial Ravena III',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/d435adb460664c22824dc34e9b915ff1.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2Q0MzVhZGI0NjA2NjRjMjI4MjRkYzM0ZTliOTE1ZmYxLmpwZyIsImlhdCI6MTc4MDc2ODcyNCwiZXhwIjoxODEyMzA0NzI0fQ.Mi95naV_43o-87SLZBUO6whqm8ta_vEfH3H29VgbAIU',
  'Teste geral de energização de circuitos. Configuração técnica preliminar de barramentos de iluminação inteligente autônoma e fitas LED integradas.',
  ARRAY['DR e DPS de segurança no quadro geral', 'Consumos residuais medidos e equilibrados', 'Estética de luminotécnica comprovada']
),
(
  'Inspeção do Sistema Hidráulico e Pressurizadores',
  'Entrega',
  'Lagoa Santa, MG - Residência Lagoa III',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/e49ccc87540341f1b920a3f1bc6b1af7.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2U0OWNjYzg3NTQwMzQxZjFiOTIwYTNmMWJjNmIxYWY3LmpwZyIsImlhdCI6MTc4MDc2ODczMywiZXhwIjoxODEyMzA0NzMzfQ.zgtGdE9kjEi7K7Rk6ROugM7P1Gpe92j2BkRvTPQ5kVQ',
  'Pressurização total de ramais de água quente de placas solares com garantia estanque e comissionamento dos reservatórios de boiler de aço inoxidável.',
  ARRAY['Boiler solar de água quente aprovado', 'Ausência total de micro-vazamentos nas roscas', 'Pressões estáticas ideais de abastecimento']
),
(
  'Emissão de Habite-se Geral e Memorial Descritivo',
  'Entrega',
  'Santa Luzia, MG - Residência Cristina II',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/f90a785ff25a418c878236cef0050953.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2Y5MGE3ODVmZjI1YTQxOGM4NzgyMzZjZWYwMDUwOTUzLmpwZyIsImlhdCI6MTc4MDc2ODc1NiwiZXhwIjoxODEyMzA0NzU2fQ.bdnG_Wq21_Qh0r3t4kQhC6KIv7Q-InTHPjnZ-XI3co8',
  'Emissão bem-sucedida do Habite-se pela prefeitura municipal com vistoria aprovada pelo Corpo de Bombeiros e geração da Certidão Negativa de Débitos do INSS.',
  ARRAY['Habite-se municipal averbado em cartório', 'Projetos As-Built finais entregues impressos', 'Segurança total certificada legalmente']
),
(
  'Entrega Formal das Chaves e Manual de Operação',
  'Entrega',
  'Nova Lima, MG - Residencial Ravena IV',
  'https://nxqlqwrlemjubyxwovdn.supabase.co/storage/v1/object/sign/IMG/IMG_CANTEIRO/fcabc0fbe9104849861e9e0a719fec67.jpg?token=eyJraWQiOiJzdG9yYWdlLXVybC1zaWduaW5nLWtleV80YWQ3OWVmMy1kODc0LTQxOTUtYTJkZi1mNjA3YzIxNmYzN2UiLCJhbGciOiJIUzI1NiJ9.eyJ1cmwiOiJJTUcvSU1HX0NBTlRFSVJPL2ZjYWJjMGZiZTkxMDQ4NDk4NjFlOWUwYTcxOWZlYzY3LmpwZyIsImlhdCI6MTc4MDc2ODc2NCwiZXhwIjoxODEyMzA0NzY0fQ.G9G0ACfZlgnMYKaNCyc1C81IWkHCmGCb4c23OuK6no4',
  'Entrega solene das chaves ao proprietário juntamente com o termo assinado de vistoria técnica aceito, manual completo do usuário e garantia estrutural de engenharia.',
  ARRAY['Entrega técnica oficial realizada', 'Garantias oficiais de fornecedores acionadas', 'Assinatura final favorável do investidor']
);
