```bash terminal
docker system df              # how much space images / containers / volumes use
docker container prune        # delete stopped containers
docker image prune            # delete dangling images (<none>)
docker image prune -a         # delete every image not used by a container
docker volume prune           # ⚠️ delete unused volumes = their DATA (databases!)
docker system prune           # containers + networks + dangling images
```
