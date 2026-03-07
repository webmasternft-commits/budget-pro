-- Consolidation badge weekly streak (ancien slug -> nouveau slug/rule)
UPDATE "badges"
SET
  "slug" = 'weekly-streak-4',
  "ruleKey" = 'weekly_streak_4',
  "title" = '4 semaines de missions',
  "description" = 'Vous avez complete au moins une mission pendant 4 semaines consecutives.',
  "iconKey" = 'badge-streak-4',
  "rarity" = 'rare',
  "category" = 'engagement',
  "sortOrder" = 13
WHERE "slug" = 'streak-4-missions' OR "ruleKey" = 'mission_streak_4';

-- Insertion / mise a jour des nouveaux badges streak
INSERT INTO "badges" ("id","slug","title","description","iconKey","ruleKey","rarity","category","sortOrder")
VALUES
('d0a1b0f1-0001-4f10-9001-000000000016','streak-3-jours','3 jours d''affilee','Vous avez maintenu votre activite 3 jours d''affilee.','badge-daily-streak-3','daily_streak_3','common','engagement',16),
('d0a1b0f1-0001-4f10-9001-000000000017','streak-7-jours','Une semaine sans pause','Vous avez maintenu votre activite 7 jours d''affilee.','badge-daily-streak-7','daily_streak_7','uncommon','engagement',17),
('d0a1b0f1-0001-4f10-9001-000000000018','streak-14-jours','2 semaines d''affilee','Vous avez maintenu votre activite 14 jours d''affilee.','badge-daily-streak-14','daily_streak_14','uncommon','engagement',18),
('d0a1b0f1-0001-4f10-9001-000000000019','streak-30-jours','Un mois complet','Vous avez maintenu votre activite 30 jours d''affilee.','badge-daily-streak-30','daily_streak_30','rare','engagement',19),
('d0a1b0f1-0001-4f10-9001-000000000020','streak-90-jours','Trimestre parfait','Vous avez maintenu votre activite 90 jours d''affilee.','badge-daily-streak-90','daily_streak_90','epic','engagement',20),
('d0a1b0f1-0001-4f10-9001-000000000021','streak-365-jours','Un an de regularite','Vous avez maintenu votre activite 365 jours d''affilee.','badge-daily-streak-365','daily_streak_365','legendary','engagement',21),
('d0a1b0f1-0001-4f10-9001-000000000022','weekly-streak-12','Un trimestre de missions','Vous avez maintenu votre serie de missions pendant 12 semaines.','badge-weekly-streak-12','weekly_streak_12','epic','engagement',22)
ON CONFLICT ("slug") DO UPDATE SET
"title" = EXCLUDED."title",
"description" = EXCLUDED."description",
"iconKey" = EXCLUDED."iconKey",
"ruleKey" = EXCLUDED."ruleKey",
"rarity" = EXCLUDED."rarity",
"category" = EXCLUDED."category",
"sortOrder" = EXCLUDED."sortOrder";
