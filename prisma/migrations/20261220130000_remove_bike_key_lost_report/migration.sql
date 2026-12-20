-- Remove the existing "bike key" lost report (category KEYS) and its related rows.
-- Other lost and found reports are left untouched.

DELETE FROM "Notification"
WHERE lower("title") LIKE '%bike key%'
   OR lower("body") LIKE '%bike key%';

DELETE FROM "ItemRecovery"
WHERE "lostItemId" IN (
  SELECT "id" FROM "LostItem"
  WHERE lower("name") IN ('bike key', 'bike key lost')
    AND "category" = 'KEYS'
);

DELETE FROM "ItemClaim"
WHERE "lostItemId" IN (
  SELECT "id" FROM "LostItem"
  WHERE lower("name") IN ('bike key', 'bike key lost')
    AND "category" = 'KEYS'
);

DELETE FROM "LostItem"
WHERE lower("name") IN ('bike key', 'bike key lost')
  AND "category" = 'KEYS';
