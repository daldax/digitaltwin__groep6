# --- BUILD STAGE ---
FROM bellsoft/liberica-openjdk-alpine-musl:25 AS builder

WORKDIR /build

# Get everything maven needs to build project
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
COPY src ./src

# Build project
RUN ./mvnw clean package -DskipTests


## --- RUNTIME STAGE ---
FROM bellsoft/liberica-openjre-alpine-musl:25

WORKDIR /app

# Copy build jar from builder stage to this stage
COPY --from=builder build/target/*.jar app.jar

EXPOSE 8080

# When container is started, this command will be ran, starting the spring boot server
ENTRYPOINT ["java", "-jar", "app.jar"]