

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(100),
    role VARCHAR(20) NOT NULL CHECK (role IN ('foreman','manager','client')),
    telegram_chat_id BIGINT,
    vk_id BIGINT,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_vk ON users(vk_id);

CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    manager_id UUID REFERENCES users(id),
    client_id UUID REFERENCES users(id),
    access_code VARCHAR(12) UNIQUE,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_projects_code ON projects(access_code);

CREATE TABLE IF NOT EXISTS project_foremen (
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    foreman_id UUID REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (project_id, foreman_id)
);

CREATE TABLE IF NOT EXISTS stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    planned_progress INT DEFAULT 0,
    actual_progress INT DEFAULT 0 CHECK (actual_progress BETWEEN 0 AND 100),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft','published')),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_stages_status ON stages(project_id, status);

CREATE TABLE IF NOT EXISTS voice_commands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stage_id UUID REFERENCES stages(id) ON DELETE CASCADE,
    foreman_id UUID REFERENCES users(id),
    transcript TEXT,
    comment TEXT,
    parsed_payload JSONB,
    audio_url TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_voice_stage ON voice_commands(stage_id, created_at DESC);

CREATE TABLE IF NOT EXISTS stage_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stage_id UUID REFERENCES stages(id) ON DELETE CASCADE,
    photo_url TEXT NOT NULL,
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_stage_photos_stage ON stage_photos(stage_id, created_at DESC);

ALTER TABLE users ADD COLUMN IF NOT EXISTS vk_id BIGINT;
ALTER TABLE voice_commands ADD COLUMN IF NOT EXISTS comment TEXT;
ALTER TABLE stages ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT NOW();
ALTER TABLE stages ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_stages_updated ON stages;
CREATE TRIGGER trg_stages_updated
BEFORE UPDATE ON stages
FOR EACH ROW EXECUTE FUNCTION set_updated_at();