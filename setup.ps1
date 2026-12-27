# Run from the SkillSync repository root in PowerShell.
Copy-Item apps/api/.env.example apps/api/.env -ErrorAction SilentlyContinue
Copy-Item apps/web/.env.example apps/web/.env -ErrorAction SilentlyContinue
npm install
docker compose up -d postgres
npm run db:generate
npm run db:migrate -- --name init
Write-Host "Setup complete. Run: npm run dev"
