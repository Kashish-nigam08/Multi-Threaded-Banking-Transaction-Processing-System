
FROM eclipse-temurin:25-jre

WORKDIR /app

RUN groupadd --system banking && \
    useradd --system --gid banking banking

COPY --chown=banking:banking target/banking-system-0.0.1-SNAPSHOT.jar app.jar

USER banking

EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70.0", "-jar", "app.jar"]
