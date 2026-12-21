# TaskBoard: a Trello-style task board for group project sprints

A responsive task board built in one day for the Hypergen technical task. You can create boards, lists and cards, drag cards between lists, and add details to each card. It works on desktop and phone, and runs locally with Docker.

![Board on desktop](docs/design/design-images/desktop-board.png)

## Features

- Create a board, with a **sprint board** option that starts with Backlog, To do, In progress, Review and Done lists and a sprint end date
- Add lists, and add, edit, delete and reorder cards
- Drag and drop cards within and between lists
- Card details: description, due date (red when overdue), labels, checklist with progress, and comments
- Responsive layout. On a phone, one list shows at a time with tabs, and a Move menu replaces dragging between lists
- Data saved in PostgreSQL through the API, with a browser copy as a backup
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
            serves the React app            GET / PUT /api/board          stores the board
```

| Part | Technology | Why |
| --- | --- | --- |
| Front end | React with Vite | Widely used, fast to set up, good drag and drop libraries |
| Drag and drop | @hello-pangea/dnd | Built for list and card boards |
| Back end | Node.js with Express | Same language as the front end, small and readable |
| Database | PostgreSQL | Reliable and widely used. The board is stored as JSON for now |
| Containers | Docker Compose | One command starts all three parts |
| CI | GitHub Actions | Builds the app and Docker images on every push |

### API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check the API is running |
| GET | `/api/board` | Get the saved board |
| PUT | `/api/board` | Save the board (validated: needs a title and lists) |

Configuration and secrets come from environment variables (`.env`, see `.env.example`).

## Project structure

```
src/            React front end (App.jsx, CardModal.jsx, NewBoardModal.jsx)
server/         Express API
docs/           Research notes and design images
Dockerfile      Front end image (build with Node, serve with nginx)
docker-compose.yml
.github/workflows/ci.yml
```

## Design and research

- Research notes, Trello comparison, user stories and priorities: `docs/`
- Wireframes for desktop, tablet and phone: `docs/design/`

## What's done and what's next

This was built in one day, so I prioritised the core of Level 1.

| Area | Status |
| --- | --- |
| Level 1: full-stack app running locally in Docker | Done |
| CI: automatic build on every push | Done |
| CD: automatic deployment to the cloud | Next step |
| Level 3: secure tunnel and login | Next step |

**Next steps**

1. Store boards, lists and cards in separate database tables, with an endpoint for each
2. Add login and accounts, then assign cards to team members
3. Activity history, search and filter, archive boards and reorder lists
4. Deploy to a cloud host (for example Render or a small cloud server) with a GitHub Actions deploy step
5. Put the app behind a Cloudflare Tunnel with Cloudflare Access, so only signed-in users can reach it

## How I used AI

I set the scope, priorities, features and design direction (warm colours, phone tabs, sprint boards). I used Claude to help draft the research notes, turn my decisions into HTML wireframes, and write the code one piece at a time. I reviewed and edited each part, tested it, committed it once it worked, and kept notes so I can explain every part.
