# Push to GitHub - Quick Start Commands
# Run these commands in PowerShell after installing Git

# Step 1: Navigate to your project directory
cd C:\Users\Tech\Documents\iphonecare

# Step 2: Configure Git (if not done already)
git config --global user.name "thalavanksa-stack"
git config --global user.email "thalavanksa@gmail.com"

# Step 3: Initialize Git repository
git init

# Step 4: Add all files to staging
git add .

# Step 5: Create your first commit
git commit -m "Initial commit: iPhone Care Management System with supplier details and manager status updates"

# Step 6: Rename branch to main (if needed)
git branch -M main

# Step 7: Add remote repository (using SSH)
git remote add origin git@github.com:thalavanksa-stack/iphonecare.git

# Step 8: Push to GitHub
git push -u origin main

# That's it! Your code will be live at:
# https://github.com/thalavanksa-stack/iphonecare
