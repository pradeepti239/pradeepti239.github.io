# Portfolio

A personal website built with Express, React, and Node, with optional MongoDB.

## Run it

You need Node.js 20.12 or newer.

    npm install
    npm start

Open http://localhost:3000. Use `npm run dev` while changing code: it rebuilds when a file changes, and you refresh the browser.

## Change the content

Everything on the page comes from `data/portfolio.json`. Edit it and refresh.

- Add a link to a project with its `url` field.
- `art` picks a project's picture: `signal`, `grid`, `tables`, `network`, or the two charts of results, `airquality` and `delivery`. The chart numbers are in `client/src/Art.jsx`.
- `education` dates are written `YYYY-MM`; each bar's width follows its length. Leave out `school` for time between degrees.
- `picture` picks a talent's picture: `presenting`, `designing`, `inventing`, `organizing`, `leading`, or `mentoring`.
- A skill step's `icon` sets its picture: `store`, `process`, `learn`, or `show`.
- `moments` lists photos in the `photos` folder. Until a photo's file is there, a colored tile holds its place. The GitHub Pages version leaves those out. Tiles are small, so pick photos with the subject near the middle.
- Each of the `talents` names a photo too. Once all of them are in `photos`, they replace the drawings, and Moments drops the ones it shares.
- `sides` are the changing lines on the intro. Each has a `fact` that opens the card named in `card`.
- Your intro photo is `photos/portrait.png`: waist up, with the background removed.
- If you change `name` or `summary`, run `npm start` again so the browser tab title updates too.

## Use MongoDB (optional)

Copy `.env.example` to `.env` and set `MONGODB_URI`. At startup the server copies `data/portfolio.json` into the database, and the API reads from there. The file is still where you edit; restart after changing it.

## Put it on GitHub Pages

GitHub Pages only hosts static files, so Express and MongoDB can't run there. This command makes a version with the content built in:

    npm run build:static

It writes `docs/index.html`. Push the project to GitHub, then in Settings, Pages, deploy from the `main` branch and the `/docs` folder. Run the command again after changing the content.

To run the full server online, use a host that supports Node.js, with `npm start` as the start command.

## Where things are

    data/portfolio.json   all the content
    server/               Express API
    client/src/           React components and styles
    scripts/build.mjs     bundles the front end
