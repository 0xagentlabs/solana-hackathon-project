#!/bin/bash

# Deployment script for Solana NFT Staking DApp

set -e  # Exit on any error

echo "🚀 Starting deployment of Solana NFT Staking DApp..."

# Check if we have the necessary tools installed
if ! command -v solana &> /dev/null; then
    echo "❌ Solana CLI not found. Please install it first."
    exit 1
fi

if ! command -v anchor &> /dev/null; then
    echo "❌ Anchor not found. Please install it first."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ NPM not found. Please install Node.js first."
    exit 1
fi

echo "✅ All required tools found."

# Build the smart contract
echo "🔨 Building smart contract..."
cd contracts
anchor build
echo "✅ Smart contract built successfully."

# Deploy the smart contract to devnet
echo "📡 Deploying smart contract to devnet..."
anchor deploy --provider.cluster devnet
echo "✅ Smart contract deployed."

# Return to root
cd ..

# Install client dependencies
echo "📦 Installing client dependencies..."
cd client
npm install
echo "✅ Client dependencies installed."

# Build the client application
echo "🏗️ Building client application..."
npm run build
echo "✅ Client application built."

# Export static site for GitHub Pages
echo "📝 Exporting static site..."
npm run export
echo "✅ Static site exported."

# Setup GitHub Pages branch if needed
echo "🌐 Setting up GitHub Pages deployment..."

# Create .nojekyll file to prevent GitHub from treating underscores as Jekyll
touch out/.nojekyll

# Configure git if not already configured
if [ -z "$(git config --global user.email)" ]; then
    git config --global user.email "deploy@openclaw.ai"
    git config --global user.name "OpenClaw Deploy Bot"
fi

# Add and commit the built site
git add .
if git diff --staged --quiet; then
    echo "💡 No changes to commit"
else
    git commit -m "Deploy: $(date)"
    echo "✅ Changes committed"
fi

echo "🎉 Deployment preparation complete!"
echo ""
echo "To complete the deployment:"
echo "1. Push your changes: git push origin main"
echo "2. Go to GitHub Settings > Pages and select '/out' folder as source"
echo "3. Your DApp will be available at: https://0xagentlabs.github.io/solana-hackathon-project/"