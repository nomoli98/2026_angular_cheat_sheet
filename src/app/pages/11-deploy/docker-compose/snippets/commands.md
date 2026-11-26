```bash terminal
docker compose up -d --build     # build what changed + start everything in the background
docker compose up -d --build front   # only one service
docker compose ps                # status of each service (healthy?)
docker compose logs -f           # every log, colored per service
docker compose logs -f backend   # one service
docker compose exec backend sh   # shell inside a running service
docker compose restart front     # restart without rebuilding
docker compose stop              # stop, keep the containers
docker compose down              # stop + delete containers and network (volumes KEPT)
docker compose down -v           # ⚠️ + delete the volumes = the database
docker compose config            # print the final file (.env resolved): debug typos
```
