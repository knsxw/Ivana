# Ivana — Communication Arts Portfolio

A full-screen portfolio landing page for Ivana, a communication arts student. The background responds to horizontal cursor movement: moving right advances the video, moving left reverses it, and stopping holds the current frame.

Built with React, TypeScript, Vite, and Tailwind CSS. This is a static frontend; it does not require an API key, database, or backend.

## Getting started

Install Node.js and npm, then run these commands from the project directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite, normally `http://127.0.0.1:5173`. The development server binds to your local machine. This project was built successfully with Node.js 18.17.1 and npm 9.6.7; use a maintained Node.js release for ongoing development.

## Commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the exact dependencies recorded in `package-lock.json`. |
| `npm run dev` | Start the development server with live updates. |
| `npm run build` | Check TypeScript and generate the production site in `dist/`. |
| `npm run preview` | Serve an existing production build locally for inspection. |

To preview the production build:

```sh
npm run build
npm run preview
```

## Features

- A paused, full-screen video controlled by horizontal cursor movement.
- Horizontal touch scrubbing on mobile devices.
- Responsive navigation with a mobile menu.
- A typewriter introduction and animated action buttons.
- About and Practice dialogs, with Escape-key dismissal.
- A share button that copies the current page URL.
- Reduced-motion support for the typewriter and decorative transitions. Direct cursor and touch scrubbing remains available.

## How cursor tracking works

The hero uses a native HTML video element with `muted`, `playsInline`, and `preload="auto"`. It does not autoplay and has no playback controls.

Each horizontal movement adjusts a target time:

```text
change in time = (horizontal movement / viewport width) × 0.8 × video duration
```

The target is clamped to the video's duration. Only one seek is issued at a time. When the video fires `seeked`, the handler applies any newer target accumulated while the previous seek was running. This keeps rapid movements from flooding the video with competing seeks.

Scrubbing is suspended while a navigation menu or dialog is open. Pointer history resets when the cursor leaves the document, the window loses focus, or a touch interaction ends.

### Local video and YouTube link

`public/hero-video.mp4` is the background asset supplied with the reference project. The local file is intentional: native video seeking provides the frame-scrubbing behavior used by the reference.

The “Film” and “Watch the film” links open [the supplied YouTube video](https://youtu.be/9KrFn-5hjgE). YouTube is an external viewing destination, not the background player. A YouTube watch URL cannot be used as an HTML video's `src`.

## Project structure

```text
Ivana/
├── public/
│   └── hero-video.mp4       # Cursor-controlled background video
├── src/
│   ├── main.tsx             # Page, dialogs, typewriter, and scrubbing logic
│   └── index.css            # Typography, layout, responsive styles, animations
├── index.html              # Page title, description, and external font links
├── package.json            # Dependencies and commands
├── package-lock.json       # Reproducible dependency versions
├── postcss.config.js       # Tailwind and Autoprefixer configuration
├── tailwind.config.js      # Tailwind content paths
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite and React configuration
```

## Customization

### Copy and navigation

Edit `src/main.tsx` to change the introduction, navigation labels, action buttons, and About or Practice text. Update the typewriter's accessible label alongside its visible copy so both stay consistent.

Edit `index.html` for the browser title and search description.

### Background video

Replace `public/hero-video.mp4` while retaining the filename, or update the video `src` in `src/main.tsx`. Use a short, browser-compatible MP4. Frequent keyframes help seeking feel responsive; large or long videos increase loading time and can make scrubbing sluggish.

Adjust the `0.8` sensitivity factor in the scrubbing calculation to change how much movement is needed. Change `object-position` in `.video-background video` in `src/index.css` to adjust the crop.

### External film

Change `VIDEO_URL` at the top of `src/main.tsx`. This updates the film links without changing the cursor-controlled background.

### Appearance and fonts

Edit `src/index.css` for colors, spacing, sizing, overlays, and breakpoints. Font stylesheet links are in `index.html`; the heading and body font variables are in `src/index.css`. Fonts load from an external provider, with local system-font fallbacks if unavailable.

### Sharing and contact

The share button copies the current page URL, so it will copy a local address during development and the public address after deployment. It needs a secure browser context, such as HTTPS or localhost. If clipboard access fails, the page prompts visitors to copy the browser address manually.

No contact email or form backend is configured.

## Verification

Run `npm run build` before committing changes. There is currently no automated test suite.

Manual checks for changes to the interaction:

1. Move the cursor right and left; confirm the video advances and reverses.
2. Stop moving; confirm the frame stays still and the video remains paused.
3. Move rapidly in both directions; confirm seeking settles at the latest target.
4. Check horizontal touch scrubbing and navigation on a mobile device.
5. Open each dialog and close it with the close button or Escape.
6. Test the film links and portfolio-copy button.
7. Check a narrow viewport for clipped text or overlapping controls.

The initial implementation passed the production build and browser checks for forward and reverse scrubbing while the video remained paused. Touch behavior should also be checked on target mobile devices before publishing.

## Deployment

Run `npm run build` and deploy the contents of `dist/` to a static web host. Use HTTPS for reliable clipboard support. The default configuration assumes the site is served from the domain root; for a subdirectory deployment, configure Vite's `base` and update root-relative asset paths accordingly.

There are no environment variables or server secrets required. Confirm permission to publish the supplied video and externally hosted fonts before distributing the site.

## Git workflow

The repository tracks source files, the dependency lockfile, and the background video. Dependencies, build output, local environment files, and OS metadata are ignored.

```sh
git status
git diff
npm run build
git add <changed-files>
git commit -m "Describe the change"
```

To connect a remote repository you own:

```sh
git remote add origin <repository-url>
git push -u origin main
```

No remote is configured by this setup, and nothing is published automatically.
