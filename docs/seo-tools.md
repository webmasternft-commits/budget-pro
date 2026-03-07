## Ajouter un nouvel outil SEO

1. Créer la page dans `frontend/src/pages/Outil{Nom}.jsx` et ajouter la route dans `frontend/src/App.jsx`.
2. Créer le widget dans `frontend/src/components/tools/{WidgetName}.jsx`.
3. Remplir les props du composant `ToolPage`:
   - metadata (`metaTitle` <= 60 chars, `metaDescription` <= 155 chars)
   - contenu éditorial structuré avec sections utiles
   - FAQ (5 a 8 items)
   - `relatedTools` (2 a 3 liens)
4. Ajouter l'URL au sitemap dans `frontend/public/sitemap.xml`.
5. Ajouter la card au hub `frontend/src/pages/OutilsHub.jsx`.
6. Ajouter les events analytics via `trackToolEvent()`:
   - `tool_used`, `tool_result_viewed`, `signup_clicked`, `related_tool_clicked`, etc.
7. Vérifier avant merge:
   - JSON-LD valide (FAQPage + WebApplication + BreadcrumbList)
   - canonical correct
   - H1 unique
   - widget lazy-loaded et contenu éditorial visible même si `SCORE_MODULE_ENABLED` est OFF
   - Lighthouse perf/SEO satisfaisants.
