# Quick Guide: Push to GitHub

Your code is committed locally and ready to push! Follow these simple steps:

## Step 1: Create Repository on GitHub

1. **Open your browser** and go to: https://github.com/new

2. **Fill in the form:**
   - Repository name: `bob-workshop-feedback`
   - Description: `Feedback collection app for Bob workshop at i-UG i-Power event`
   - Visibility: **Public** (or Private if you prefer)
   - ⚠️ **IMPORTANT:** Do NOT check any boxes (no README, no .gitignore, no license)

3. **Click "Create repository"**

## Step 2: Copy Your Repository URL

After creating, GitHub will show you a page with setup instructions. Copy your repository URL:

**HTTPS format:**
```
https://github.com/YOUR_USERNAME/bob-workshop-feedback.git
```

**SSH format (if you have SSH keys):**
```
git@github.com:YOUR_USERNAME/bob-workshop-feedback.git
```

## Step 3: Run These Commands

Open your terminal in the `c:/Github/feedback` directory and run:

```bash
# Add GitHub as remote (replace YOUR_USERNAME with your actual GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/bob-workshop-feedback.git

# Push your code to GitHub
git push -u origin main
```

**Example with actual username:**
```bash
git remote add origin https://github.com/AndrewLaidlaw/bob-workshop-feedback.git
git push -u origin main
```

## Step 4: Enter Credentials

When prompted:
- **Username:** Your GitHub username
- **Password:** Your Personal Access Token (NOT your GitHub password)

### Don't have a Personal Access Token?

1. Go to: https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name: "Bob Workshop Feedback App"
4. Select scope: **repo** (full control of private repositories)
5. Click "Generate token"
6. **Copy the token** (you won't see it again!)
7. Use this token as your password when pushing

## Step 5: Verify

After pushing, visit your repository:
```
https://github.com/YOUR_USERNAME/bob-workshop-feedback
```

You should see all your files!

## Troubleshooting

### "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/bob-workshop-feedback.git
```

### "Authentication failed"
- Make sure you're using a Personal Access Token, not your password
- Generate a new token at: https://github.com/settings/tokens

### "Permission denied (publickey)" (SSH)
- Use HTTPS instead, or set up SSH keys
- Guide: https://docs.github.com/en/authentication/connecting-to-github-with-ssh

## What's Next?

After successfully pushing:

1. ✅ Your code is now on GitHub
2. ✅ Share the repository URL with your team
3. ✅ Continue with Cloudant setup (see CLOUDANT-SETUP.md)
4. ✅ Deploy to IBM Cloud (see DEPLOYMENT.md)

## Quick Commands Reference

```bash
# Check current remote
git remote -v

# View commit history
git log --oneline

# Check status
git status

# Make changes and push
git add .
git commit -m "Your commit message"
git push
```

---

**Need help?** Check GITHUB-SETUP.md for more detailed instructions.