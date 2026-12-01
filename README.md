# Ting-Yu's Arcade — Project 3

A SvelteKit arcade with Battleship, 2048, and a mini crossword. The Home, About, Contact, and crossword pages were moved from Project 1 into this app.

## Previous Project 2 site

[Play Ting-Yu's Arcade](https://cs-5610-project2-blue.vercel.app/)

## Features

- Play 2048 with arrow keys or by swiping the board.
- Track your score and high score, start a new game, and keep playing after reaching 2048.
- Save your 2048 game and high score in your browser.
- Enter an optional seed to repeat tile spawns when you make the same moves.
- Play the mini crossword.
- Register with an optional profile image, play Battleship against a person or AI, and place ships by dragging or keyboard selection.
- See game changes without a full-page refresh through 15-second polling on game pages.

2048 and Battleship game logic comes from the [@ting-yu/arcade-core](https://www.npmjs.com/package/@ting-yu/arcade-core) package. Battleship's backend is a separate Hono app and MongoDB database.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal.

## Check the project

```bash
npm run check
npm run build
```

## Repositories

- [Arcade app](https://github.com/ting-yu2025/CS5610-Project2)
- [Shared game rules](https://github.com/ting-yu2025/arcade-core)
- [Battleship API](https://github.com/ting-yu2025/ting-yu-arcade-api)

## Project 3 Battleship

The Battleship pages use SvelteKit server loads and form actions. Browser code never calls the Hono API directly. The server stores the API session token in an HttpOnly cookie.
Signed-out visitors can open Battleship from the navigation and browse a public list of completed games. Waiting and active games remain private, and only finished games reveal both boards.

The live app is at [ting-yu-arcade.onrender.com](https://ting-yu-arcade.onrender.com/), and the API health check is at [ting-yu-arcade-api.onrender.com/health](https://ting-yu-arcade-api.onrender.com/health).

## Project 3 local setup

Set `API_BASE_URL` to the Hono server URL (see `.env.example`), then run `npm ci` and `npm run dev`. The backend must have a working MongoDB connection for signup and games.

For Render, build with `npm ci && npm run build` and start with `npm run start`. Add `API_BASE_URL` to the Render service's environment settings. The value is the HTTPS origin of the deployed Hono API, without `/api` at the end.
