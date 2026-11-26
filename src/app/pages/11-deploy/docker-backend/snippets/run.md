```bash terminal
# build + start both, in the background
docker compose up -d --build

# is it up? (STATUS should say "healthy")
docker compose ps
docker compose logs -f backend
curl http://localhost:8080/actuator/health      # {"status":"UP"}

# open psql INSIDE the db container
docker compose exec db psql -U app -d appdb
#   \dt             list the tables
#   select * from person;
#   \q              quit

# after a Java change: rebuild only the backend
docker compose up -d --build backend

docker compose down       # stop + remove the containers (data kept in the volume)
docker compose down -v    # ⚠️ also delete the volume = empty database
```

```bash No Dockerfile (buildpacks)
# Spring Boot can build an OCI image itself (Cloud Native Buildpacks)
./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=my-backend
docker run -p 8080:8080 my-backend
```
