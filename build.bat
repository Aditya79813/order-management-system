@echo off
echo Building Microservices...

cd eureka-server
call mvn clean package -DskipTests
cd ..

cd api-gateway
call mvn clean package -DskipTests
cd ..

cd user-service
call mvn clean package -DskipTests
cd ..

cd inventory-service
call mvn clean package -DskipTests
cd ..

cd order-service
call mvn clean package -DskipTests
cd ..

echo All services built successfully!
echo Run 'docker-compose up --build' to start the system.
pause
