-- Backfill the main contact number onto the existing settings row.
-- Scoped to rows that were never filled in, so an owner-entered number is
-- never overwritten by a redeploy.
UPDATE "Settings" SET "phone" = '+389 70 383 856' WHERE "phone" = '';
