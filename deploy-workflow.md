# GitHub Pages Deployment Workflow

To enable automatic deployment to GitHub Pages, please follow these steps:

1. Go to your repository on GitHub: https://github.com/0xagentlabs/solana-hackathon-project
2. Navigate to Settings > Pages
3. Under "Source", select "GitHub Actions"
4. Add the following workflow file to `.github/workflows/deploy.yml` in a new commit:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [ "main" ]

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
    - name: Checkout
      uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
        cache-dependency-path: 'client/package-lock.json'
    
    - name: Install dependencies
      run: |
        cd client
        npm ci
    
    - name: Build application
      run: |
        cd client
        npm run build
        npm run export
    
    - name: Setup Pages
      uses: actions/configure-pages@v4
    
    - name: Upload artifact
      uses: actions/upload-pages-artifact@v3
      with:
        path: './client/out'
    
    - name: Deploy to GitHub Pages
      id: deployment
      uses: actions/deploy-pages@v4
```

After adding this workflow, your site will be automatically deployed to GitHub Pages whenever you push to the main branch.

Alternatively, you can manually deploy by running:
```bash
npm run build
npm run export
```
in the client directory and then pushing the generated `out` folder to the `gh-pages` branch.