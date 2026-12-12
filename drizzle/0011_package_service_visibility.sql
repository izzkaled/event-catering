ALTER TABLE "package_services"
  ADD COLUMN IF NOT EXISTS "visible" boolean NOT NULL DEFAULT true;
