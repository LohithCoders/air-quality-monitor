# Air Quality Monitor - Quick Deploy Script
# This script commits your changes and helps you deploy

Write-Host "🚀 Air Quality Monitor - Deployment Helper" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

# Step 1: Stage all changes
Write-Host "📦 Step 1: Staging all changes..." -ForegroundColor Cyan
git add .

# Step 2: Commit changes
Write-Host "💾 Step 2: Committing changes..." -ForegroundColor Cyan
$commitMessage = "feat: Add new features - PDF reports, affiliate products, health recommendations, ads, bug fixes"
git commit -m $commitMessage

# Step 3: Check remote
Write-Host "🔍 Step 3: Checking Git remote..." -ForegroundColor Cyan
$remote = git remote -v
if ($remote) {
    Write-Host "✅ Git remote found:" -ForegroundColor Green
    Write-Host $remote
    Write-Host ""
    
    # Push to GitHub
    Write-Host "📤 Pushing to GitHub..." -ForegroundColor Cyan
    git push
    
    Write-Host ""
    Write-Host "✅ Code pushed to GitHub successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠️  No Git remote configured." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To add a remote, run:" -ForegroundColor Yellow
    Write-Host "git remote add origin https://github.com/YOUR_USERNAME/air-quality-monitor.git" -ForegroundColor White
    Write-Host "git push -u origin master" -ForegroundColor White
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Green
Write-Host "🎯 Next Steps - Choose Your Deployment:" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host ""

Write-Host "Option 1: GitHub Pages (Frontend Only - Free)" -ForegroundColor Cyan
Write-Host "  1. Go to your GitHub repository" -ForegroundColor White
Write-Host "  2. Settings → Pages" -ForegroundColor White
Write-Host "  3. Source: main branch → /frontend folder" -ForegroundColor White
Write-Host "  4. Save and wait 2-3 minutes" -ForegroundColor White
Write-Host ""

Write-Host "Option 2: Vercel (Fastest Full Stack)" -ForegroundColor Cyan
Write-Host "  1. Visit https://vercel.com" -ForegroundColor White
Write-Host "  2. Import your GitHub repository" -ForegroundColor White
Write-Host "  3. Set Root Directory: frontend" -ForegroundColor White
Write-Host "  4. Deploy!" -ForegroundColor White
Write-Host ""

Write-Host "Option 3: Netlify (Easy Full Stack)" -ForegroundColor Cyan
Write-Host "  1. Visit https://netlify.com" -ForegroundColor White
Write-Host "  2. New site from Git" -ForegroundColor White
Write-Host "  3. Select your repository" -ForegroundColor White
Write-Host "  4. Publish directory: frontend" -ForegroundColor White
Write-Host "  5. Deploy!" -ForegroundColor White
Write-Host ""

Write-Host "Option 4: Railway (Zero Config)" -ForegroundColor Cyan
Write-Host "  1. Visit https://railway.app" -ForegroundColor White
Write-Host "  2. New Project → Deploy from GitHub" -ForegroundColor White
Write-Host "  3. Select repository" -ForegroundColor White
Write-Host "  4. Done! Auto-deploys on every push" -ForegroundColor White
Write-Host ""

Write-Host "📖 For detailed instructions, see DEPLOYMENT_GUIDE.md" -ForegroundColor Yellow
Write-Host ""
Write-Host "✨ Your Air Quality Monitor is ready to deploy!" -ForegroundColor Green
