ALTER TABLE programmes
ADD COLUMN tier text;

ALTER TABLE programmes
ADD CONSTRAINT programme_tier_valid
CHECK (tier IN ('S', 'A', 'B', 'C', 'D'));