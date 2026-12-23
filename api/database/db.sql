CREATE TABLE users(
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email TEXT NOT NULL UNIQUE,
      auth_key_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      storage_quota BIGINT NOT NULL,
      used_storage BIGINT NOT NULL DEFAULT 0,
      is_admin BOOL NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    token TEXT NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE folders(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID,
    encrypted_name BYTEA NOT NULL,
    size BIGINT NOT NULL DEFAULT 0,
    in_trash BOOL DEFAULT FALSE,
    modified_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (owner_id, id),
    FOREIGN KEY (owner_id, parent_id)
        REFERENCES folders(owner_id, id) ON DELETE CASCADE
);

CREATE TABLE files(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID,
    encrypted_name BYTEA NOT NULL,
    size BIGINT NOT NULL,
    in_trash BOOL DEFAULT FALSE,
    modified_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (owner_id, id),
    FOREIGN KEY (owner_id, parent_id)
      REFERENCES folders(owner_id, id) ON DELETE CASCADE
);

CREATE INDEX folders_parent_idx ON folders (owner_id, parent_id);
CREATE INDEX files_parent_idx ON files (owner_id, parent_id);
