CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Índices serão criados pelas migrações do Alembic
-- Estes índices são criados apenas se as tabelas existirem
-- (As tabelas são criadas pelo Alembic ou pelo init_db do backend)