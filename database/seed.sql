-- PataSolidária · seed.sql
-- Dados de exemplo. Rode depois do schema.sql.

SET NAMES utf8mb4;
USE patasolidaria;

-- Usuário de demonstração
-- e-mail: voluntario@exemplo.com  senha: patasolidaria123
-- O banco guarda só o hash bcrypt da senha.
INSERT INTO app_user (name, email, password_hash) VALUES
  ('Voluntária Demo', 'voluntario@exemplo.com', '$2b$10$JRncv91XZe3tFtbmbgKUSeFGT.JvDivqFbZqMbniJA0AJFZhTBtBK');

INSERT INTO category (name) VALUES
  ('Ração'),
  ('Medicamentos'),
  ('Higiene e limpeza'),
  ('Acessórios');

INSERT INTO supply (category_id, name, unit) VALUES
  (1, 'Ração para cães adultos 15 kg', 'saco'),
  (1, 'Ração para filhotes 10 kg', 'saco'),
  (1, 'Ração para gatos 10 kg', 'saco'),
  (1, 'Ração úmida para gatos', 'sachê'),
  (2, 'Vermífugo', 'comprimido'),
  (2, 'Antipulgas', 'pipeta'),
  (3, 'Areia higiênica 4 kg', 'pacote'),
  (3, 'Desinfetante 5 L', 'galão'),
  (3, 'Tapete higiênico', 'pacote'),
  (4, 'Coleira', 'unidade'),
  (4, 'Cobertor', 'unidade');

INSERT INTO donor (name, email, phone) VALUES
  ('Agropecuária Campo Verde', 'contato@campoverde.exemplo.com', '(14) 3433-2010'),
  ('Beatriz Nogueira', 'beatriz.nogueira@exemplo.com', '(14) 99812-4471'),
  ('Rafael Toledo', NULL, '(14) 99654-1180'),
  ('Escola Estadual Monte Azul', 'secretaria@monteazul.exemplo.com', NULL);

INSERT INTO donation (donor_id, donated_on, notes) VALUES
  (1, '2026-11-07', 'Entrega feita pela própria loja'),
  (2, '2026-11-14', NULL),
  (4, '2026-11-21', 'Campanha de arrecadação dos alunos do 7º ano');

INSERT INTO donation_supply (donation_id, supply_id, quantity) VALUES
  (1, 1, 6),
  (1, 3, 4),
  (1, 8, 2),
  (2, 5, 20),
  (2, 6, 10),
  (3, 7, 12),
  (3, 11, 8);
