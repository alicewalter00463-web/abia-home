# AbiaHome

Property in Abia State: find, verify and move in.

A client-only React app (Vite, TanStack Router, Tailwind CSS) hosted on GitHub Pages.

## Development

You need Node.js 22.12 or newer.

```sh
npm install
npm run dev
npm test
npm run build
```

To preview with the GitHub Pages path (macOS/Linux):

```sh
BASE_PATH=/<repo>/ npm run build
BASE_PATH=/<repo>/ npm run preview
```

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes the site.
