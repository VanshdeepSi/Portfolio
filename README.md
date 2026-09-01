# Vanshdeep Singh — Portfolio

A clean, professional, and performant personal portfolio website built with Next.js 14, TypeScript, and Tailwind CSS. 

## Tech Stack
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Deployment**: Vercel

## How to Edit Content
The site is designed so you never have to touch a React component to update your portfolio. 
**All text, links, projects, and skills live in a single file:**
`src/lib/content.ts`

Simply open that file, update the strings or arrays, and save. The site will automatically reflect your changes.

### Placeholders to Fill In
Be sure to search `content.ts` for `TODO` comments. You'll need to fill in:
1. Your email address in the `contactContent` section.
2. The deployed URL in the `siteMetadata` section.
3. Live links or GitHub URLs for your projects (like Prism Web).

## Running Locally

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deploying to Vercel

The easiest way to deploy this Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

1. Push this repository to GitHub.
2. Log in to Vercel and click "Add New Project".
3. Import your GitHub repository.
4. Leave all build settings as default and click "Deploy".
5. Once deployed, take your Vercel URL and update the `url` field in `src/lib/content.ts` for SEO.

## Features
- **Semantic HTML & Accessible**: Proper heading structure, focus states, and aria labels.
- **Prefers Reduced Motion**: Animations are automatically disabled for users who have requested reduced motion in their OS settings.
- **Responsive Design**: Carefully tuned typography and layouts for mobile, tablet, and desktop.
- **Dynamic Skill Accordions**: A clean way to present technical depth without overwhelming the user.
