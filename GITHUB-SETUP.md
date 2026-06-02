# GitHub Repository Setup Guide

Your code is ready to push to GitHub! Follow these steps to create and push to a new repository.

## Current Status

✅ Git repository initialized
✅ All files committed locally
✅ Ready to push to GitHub

## Option 1: Create Repository via GitHub CLI (Fastest)

If you have GitHub CLI installed:

```bash
# Login to GitHub (if not already)
gh auth login

# Create repository and push
gh repo create bob-workshop-feedback --public --source=. --remote=origin --push

# View your repository
gh repo view --web
```

## Option 2: Create Repository via GitHub Web Interface

### Step 1: Create Repository on GitHub

1. Go to: https://github.com/new
2. Fill in the details:
   - **Repository name:** `bob-workshop-feedback`
   - **Description:** `Feedback collection app for Bob workshop at i-UG i-Power event`
   - **Visibility:** Public (or Private if you prefer)
   - **DO NOT** initialize with README, .gitignore, or license (we already have these)
3. Click **Create repository**

### Step 2: Push Your Code

GitHub will show you commands. Use these:

```bash
# Add the remote repository
git remote add origin https://github.com/YOUR_USERNAME/bob-workshop-feedback.git

# Push your code
git push -u origin main
```

**Replace `YOUR_USERNAME`** with your actual GitHub username.

### Step 3: Verify

Visit your repository:
```
https://github.com/YOUR_USERNAME/bob-workshop-feedback
```

## Option 3: Using SSH (If you have SSH keys set up)

```bash
# Add remote with SSH
git remote add origin git@github.com:YOUR_USERNAME/bob-workshop-feedback.git

# Push code
git push -u origin main
```

## Troubleshooting

### Error: "remote origin already exists"

```bash
# Remove existing remote
git remote remove origin

# Add the correct remote
git remote add origin https://github.com/YOUR_USERNAME/bob-workshop-feedback.git
```

### Error: "failed to push some refs"

```bash
# Force push (only if this is a new repository)
git push -u origin main --force
```

### Error: "Support for password authentication was removed"

You need to use a Personal Access Token instead of your password:

1. Go to: https://github.com/settings/tokens
2. Click **Generate new token (classic)**
3. Select scopes: `repo` (full control)
4. Generate and copy the token
5. Use the token as your password when pushing

Or use GitHub CLI or SSH instead.

## After Pushing

### Update README with Your Repository URL

The README.md currently has placeholder text. Update it:

```bash
# Edit README.md and replace <your-repo-url> with your actual URL
# Then commit and push the change
git add README.md
git commit -m "Update repository URL in README"
git push
```

### Add Repository Topics (Optional)

On GitHub, add topics to make your repository discoverable:
- `ibm-cloud`
- `cloudant`
- `feedback-app`
- `nodejs`
- `express`
- `serverless`

### Enable GitHub Pages (Optional)

If you want to host documentation:
1. Go to repository **Settings**
2. Scroll to **Pages**
3. Select source: `main` branch, `/docs` folder
4. Save

## Repository Structure

Your repository now contains:

```
bob-workshop-feedback/
├── .github/              # (Optional: Add workflows)
├── public/               # Frontend files
│   ├── index.html       # Feedback form
│   └── admin.html       # Admin dashboard
├── src/                 # Backend source
│   └── db.js           # Database service
├── .dockerignore       # Docker ignore rules
├── .env.example        # Environment template
├── .gitignore          # Git ignore rules
├── ARCHITECTURE.md     # Architecture docs
├── CLOUDANT-SETUP.md   # Cloudant setup guide
├── DEPLOYMENT.md       # Deployment guide
├── Dockerfile          # Container config
├── GITHUB-SETUP.md     # This file
├── package.json        # Dependencies
├── README.md           # Main documentation
├── deploy.sh           # Deployment script
└── server.js           # Express server
```

## Next Steps After Pushing

1. **Share the repository:**
   ```
   https://github.com/YOUR_USERNAME/bob-workshop-feedback
   ```

2. **Clone on another machine:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/bob-workshop-feedback.git
   cd bob-workshop-feedback
   npm install
   ```

3. **Deploy to IBM Cloud:**
   ```bash
   ./deploy.sh
   ```

4. **Add collaborators** (if needed):
   - Go to repository **Settings** → **Collaborators**
   - Add team members

## Useful Git Commands

```bash
# Check status
git status

# View commit history
git log --oneline

# Create a new branch
git checkout -b feature-name

# Push changes
git add .
git commit -m "Description of changes"
git push

# Pull latest changes
git pull origin main

# View remote URL
git remote -v
```

## GitHub Repository Best Practices

### Add a License

Consider adding a license file:
```bash
# Create LICENSE file (MIT License example)
echo "MIT License" > LICENSE
git add LICENSE
git commit -m "Add MIT license"
git push
```

### Add GitHub Actions (Optional)

Create `.github/workflows/deploy.yml` for automated deployment.

### Protect Main Branch

In repository settings:
- Enable branch protection for `main`
- Require pull request reviews
- Require status checks to pass

### Add Issue Templates

Create `.github/ISSUE_TEMPLATE/` for bug reports and feature requests.

## Support

- GitHub Docs: https://docs.github.com
- Git Docs: https://git-scm.com/doc
- GitHub CLI: https://cli.github.com/

---

**Ready to push?** Choose one of the options above and follow the steps!