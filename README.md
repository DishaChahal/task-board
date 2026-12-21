# TaskBoard: a Trello-style task board for group project sprints

A responsive task board built in one day for the Hypergen technical task. You can create boards, lists and cards, drag cards between lists, and add details to each card. It works on desktop and phone, and runs locally with Docker.

**Live demo:** https://dishachahal.github.io/task-board/ (front end only, saves to your browser. The full version with login and the database runs in Docker.)

![Board on desktop](docs/design/design-images/desktop-board.png)

## Features

- Create a board, with a **sprint board** option that starts with Backlog, To do, In progress, Review and Done lists and a sprint end date
- Add lists, and add, edit, delete and reorder cards
- Drag and drop cards within and between lists
- Card details: description, due date (red when overdue), labels, checklist with progress, and comments
- Assign team members to cards, shown as initials on each card
- Activity history on each card: created, moved between lists, details updated
- Search cards by title, description or assignee name; rename and delete lists
- Login and accounts: each user has their own board. Passwords are hashed with scrypt, and sessions use random tokens
- Responsive layout. On a phone, one list shows at a time with tabs, and a Move menu replaces dragging between lists
- Data saved in PostgreSQL through the API when logged in, or in the browser when there is no back end (the live demo)
- Sample data, so the app can be tested straight away

## Run it locally with Docker

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/DishaChahal/task-board.git
cd task-board
cp .env.example .env      # optional: change the database password
docker compose up --build
```

Open **http://localhost:8080**. Press `Ctrl + C` to stop.

| Command | What it does |
| --- | --- |
| `docker compose up --build` | Build and start the front end, back end and database |
| `docker compose down` | Stop and remove the containers (data is kept) |
| `docker compose down -v` | Stop and also delete the saved data |

## Deployment (CI/CD)

- **CI:** `.github/workflows/ci.yml` runs on every push and pull request. It builds the front end, checks the API code and builds all three Docker images.
- **CD:** `.github/workflows/pages.yml` runs on every push to `master`. It builds the front end and publishes it to GitHub Pages: https://dishachahal.github.io/task-board/
- To set it up on a fork: Settings → Pages → Source: **GitHub Actions**, then push to `master`.
- The live site has no back end, so it runs in offline mode (no login, saves to the browser). The full version runs in Docker.

## Secure access: tunnel and login (Level 3)

**Login:** users register and log in with an email and password. Passwords are hashed with scrypt and a random salt, sessions use random tokens, and the board endpoints need a valid login.

**Tunnel:** to share the Docker app over https without opening ports on your network:

1. Download `cloudflared` from the [Cloudflare releases page](https://github.com/cloudflare/cloudflared/releases) (Mac: `cloudflared-darwin-arm64.tgz`)
2. Start the app with `docker compose up`
3. Run `cloudflared tunnel --url http://localhost:8080`
4. Open the `https://….trycloudflare.com` link it prints. It works until you press `Ctrl + C`, and changes each time.

Next step: a named tunnel with Cloudflare Access, so only approved emails can reach the link at all.

## Run it without Docker (for development)

```bash
npm install
npm run dev          # front end at http://localhost:5173
```

The front end works on its own and saves to the browser. To use the API as well, start PostgreSQL, then in another terminal:

```bash
cd server
npm install
DATABASE_URL=postgres://user:password@localhost:5432/taskboard npm start
```

## Architecture

```
Browser ──> web (nginx, port 8080) ──/api──> api (Express, port 3001) ──> db (PostgreSQL)
            serves the React app            auth + board endpoints        users, sessions, boards
```

| Part | Technology | Why |
| --- | --- | --- |
| Front end | React with Vite | Widely used, fast to set up, good drag and drop libraries |
| Drag and drop | @hello-pangea/dnd | Built for list and card boards |
| Back end | Node.js with Express | Same language as the front end, small and readable |
| Database | PostgreSQL | Reliable and widely used. The board is stored as JSON for now |
| Containers | Docker Compose | One command starts all three parts |
| CI | GitHub Actions | Builds the app and Docker images on every push |
| CD | GitHub Actions + GitHub Pages | Deploys the front end on every push to master |

### API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check the API is running |
| POST | `/api/auth/register` | Create an account (name, email, password of 8+ characters) |
| POST | `/api/auth/login` | Log in and get a session token |
| GET | `/api/auth/me` | Get the logged-in user |
| POST | `/api/auth/logout` | End the session |
| GET | `/api/board` | Get your saved board (login needed) |
| PUT | `/api/board` | Save your board (login needed; validated: needs a title and lists) |

Configuration and secrets come from environment variables (`.env`, see `.env.example`).

## Project structure

```
src/            React front end (App.jsx, CardModal.jsx, NewBoardModal.jsx, LoginPage.jsx)
server/         Express API
docs/           Research notes and design images
Dockerfile      Front end image (build with Node, serve with nginx)
docker-compose.yml
.github/workflows/   ci.yml (build checks), pages.yml (deploy)
```

## Design and research

- Research notes, Trello comparison, user stories and priorities: `docs/`
- Wireframes for desktop, tablet and phone: `docs/design/`

## What's done and what's next

This was built in one day. I finished Level 1 first, then added the simplest working version of Levels 2 and 3.

| Area | Status |
| --- | --- |
| Level 1: full-stack app running locally in Docker | Done |
| CI: automatic build on every push | Done |
| Level 2: CD, front end deployed to GitHub Pages on every push | Done |
| Level 2: back end and database in the cloud | Next step |
| Login and accounts | Done |
| Level 3: Cloudflare quick tunnel with login | Done |
| Level 3: Cloudflare Access (only approved users) | Next step |

**Next steps**

1. Store boards, lists and cards in separate database tables, with an endpoint for each
2. Shared boards, so team members log in and work on the same board
3. Deploy the API and database to a cloud host (for example Render), so the live demo has login too
4. Session expiry and rate limiting on login
5. A named Cloudflare Tunnel with Cloudflare Access, so only approved users can reach the app

## How I used AI

I set the scope, priorities, features and design direction (warm colours, phone tabs, sprint boards). I used Claude to help draft the research notes, turn my decisions into HTML wireframes, and write the code one piece at a time. I reviewed and edited each part, tested it, committed it once it worked, and kept notes so I can explain every part.
