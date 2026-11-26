```xml pom.xml
<properties>
    <!-- must match the JDK/JRE images in the Dockerfile -->
    <java.version>21</java.version>
</properties>

<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <!-- /actuator/health: used by the Docker healthcheck -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-actuator</artifactId>
    </dependency>
    <!-- the PostgreSQL JDBC driver -->
    <dependency>
        <groupId>org.postgresql</groupId>
        <artifactId>postgresql</artifactId>
        <scope>runtime</scope>
    </dependency>
</dependencies>
```

```properties src/main/resources/application.properties
server.port=8080

# defaults for running WITHOUT Docker (mvn spring-boot:run + a local Postgres)
# in Docker, the SPRING_DATASOURCE_* env variables override them (see Compose)
spring.datasource.url=jdbc:postgresql://localhost:5432/appdb
spring.datasource.username=app
spring.datasource.password=app

# update = create/alter the tables from the @Entity classes (dev only: use Flyway/Liquibase in prod)
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false

# only expose the health endpoint
management.endpoints.web.exposure.include=health
```
