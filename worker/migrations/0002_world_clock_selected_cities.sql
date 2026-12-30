ALTER TABLE world_clock_preferences
ADD COLUMN selected_json TEXT NOT NULL DEFAULT '["DEL","LHR"]';
