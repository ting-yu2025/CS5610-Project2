# Ting-Yu's Arcade — CS5610 Project 4

A SvelteKit arcade with live Liar's Dice, Battleship, 2048, and a mini crossword. The Home, About, Contact, and crossword pages were moved from Project 1 into this app.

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
- [Liar's Dice realtime service](https://github.com/ting-yu2025/ting-yu-arcade-realtime)

## Project 3 Battleship

The Battleship pages use SvelteKit server loads and form actions. Browser code never calls the Hono API directly. The server stores the API session token in an HttpOnly cookie.
Signed-out visitors can open Battleship from the navigation and browse a public list of completed games. Waiting and active games remain private, and only finished games reveal both boards.

The live app is at [ting-yu-arcade.onrender.com](https://ting-yu-arcade.onrender.com/), and the API health check is at [ting-yu-arcade-api.onrender.com/health](https://ting-yu-arcade-api.onrender.com/health).

## Project 3 local setup

Set `API_BASE_URL` to the Hono server URL (see `.env.example`), then run `npm ci` and `npm run dev`. The backend must have a working MongoDB connection for signup and games.

For Render, build with `npm ci && npm run build` and start with `npm run start`. Add `API_BASE_URL` to the Render service's environment settings. The value is the HTTPS origin of the deployed Hono API, without `/api` at the end.

## Project 4: live Liar's Dice

Open `/games/dice`, log in, and create a room. Share the room link with two other logged-in accounts. Ordinary tabs share one login cookie, so for a solo demo use three separate browser environments, such as a normal window, a private window, and a second browser. Once all three show as connected, any player can click **Start game**. The current player can bid or challenge. The room updates from WebSocket messages without refreshing.

The browser asks the SvelteKit `/games/dice/:id/ticket` endpoint for a short-lived ticket. This endpoint calls the API with the HttpOnly session token, then returns the ticket and public socket URL to the browser. The browser connects directly to the realtime service's `/ws/dice`. The service sends each account only its own dice faces until a challenge reveals the previous round. Visitors who have not joined can watch without seeing private dice.

The `/high-score` page lists Liar's Dice winners from saved games. The `/chat` page uses a separate realtime socket and displays saved messages with the verified sender name.

Run `npm run typecheck`, `npm run check`, and `npm run build` before deployment. In Render, set `API_BASE_URL` to the HTTPS origin of the API service and `REALTIME_BASE_URL` to the realtime service origin. Use `npm ci && npm run build` / `npm start`. Visiting the page wakes a sleeping free service through a normal user request; the app does not use a keep-awake timer.
