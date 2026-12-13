# Asanro Jay Mansukhani — Portfolio

Personal portfolio built with React, Vite, Tailwind CSS v4, Framer Motion and Lenis (smooth scrolling).

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Edit the content

Everything you'd want to change is in **`src/data.js`**: profile links, the scroll-revealed statement, experience, projects, research, skills and education.

- To show a "View code" link on a project, add `link: 'https://github.com/AsanroJay/<repo>'` to it.
- To add a "Download CV" button, put your PDF in `public/resume.pdf` and set `resume: 'resume.pdf'` in `profile`.

## Deploy to GitHub Pages

1. Create a repository named **`AsanroJay.github.io`** (the site will live at `https://asanrojay.github.io`).
   Any other name works too; the site will then be at `https://asanrojay.github.io/<repo-name>/`.
2. Push this folder:
   ```bash
   git init
   git add .
   git commit -m "Portfolio"
   git branch -M main
   git remote add origin https://github.com/AsanroJay/AsanroJay.github.io.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages** and set **Source** to **GitHub Actions**.

The workflow in `.github/workflows/deploy.yml` builds and publishes the site on every push to `main`, and works out the correct base path from the repository name.

## Structure

```
src/
  data.js                 content
  App.jsx                 page layout + smooth scrolling
  components/
    Nav.jsx               frosted nav that hides on scroll down
    Hero.jsx              name reveal, shrinks away on scroll
    Statement.jsx         words light up as you scroll
    Experience.jsx        sticky role details, progress rule
    Projects.jsx          pinned horizontal gallery (stacks on mobile)
    ProjectArt.jsx        the five interactive project demos
    Research.jsx, Skills.jsx, Contact.jsx
```

Animations respect the "reduce motion" system setting: smooth scrolling is turned off and the project gallery becomes a normal vertical list.
