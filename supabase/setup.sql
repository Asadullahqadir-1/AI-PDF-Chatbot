-- Run this once in Supabase: open the SQL Editor, paste everything and press Run.
-- Running it again is safe and keeps your documents.

create extension if not exists vector;

create table if not exists documents (
  id bigserial primary key,
  content text,
  metadata jsonb,
  embedding vector(1536) -- the size that OpenAI's text-embedding-3-small returns
);

-- No rules are added on purpose: only the service role key of the backend can read or change the table.
alter table documents enable row level security;

-- Finds the pages of one document quickly. There is no index on the vectors, because an approximate
-- index can miss pages when the search is limited to one person's documents.
create index if not exists documents_metadata_idx on documents using gin (metadata jsonb_path_ops);

create or replace function match_documents (
  query_embedding vector(1536),
  match_count int default null,
  filter jsonb default '{}'
) returns table (id bigint, content text, metadata jsonb, similarity float)
language sql stable
as $$
  select d.id, d.content, d.metadata, 1 - (d.embedding <=> query_embedding) as similarity
  from documents d
  where d.metadata @> filter
  order by d.embedding <=> query_embedding
  limit match_count;
$$;
