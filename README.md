# Microservices Order Management System

A robust, distributed Order Management System built with Spring Boot, Spring Cloud, and React. This project demonstrates modern microservices patterns including service discovery, API gateway routing, inter-service communication via Feign, and fault tolerance with Resilience4j.

## 🏗️ Architecture

The system consists of five microservices and a modern frontend:

- **Eureka Server**: Service registry for dynamic service discovery.
- **API Gateway**: Single entry point handling routing and global CORS.
- **User Service**: Manages customer profiles (H2 Database).
- **Inventory Service**: Handles product stock levels and updates (H2 Database).
- **Order Service**: Orchestrates orders, validates users, and checks stock.
- **OMS Frontend**: React + TypeScript + Tailwind CSS dashboard.

```mermaid
graph TD
    Client[Web Browser] -->|Port 8080| Gateway[API Gateway]
    Gateway -->|/api/users| US[User Service]
    Gateway -->|/api/inventory| IS[Inventory Service]
    Gateway -->|/api/orders| OS[Order Service]
    
    OS -->|Feign| US
    OS -->|Feign| IS
    
    US & IS & OS & Gateway -.->|Register| Eureka[Eureka Server]
```

## 🛠️ Tech Stack

- **Backend**: Java 17, Spring Boot 3.2.2, Spring Cloud 2023.0.0
- **Communication**: OpenFeign (Synchronous REST)
- **Resilience**: Resilience4j (Circuit Breaker)
- **Database**: H2 (In-memory)
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **DevOps**: Docker, Maven

## 🚀 Getting Started

### Prerequisites
- JDK 17 or higher
- Node.js & npm
- Maven

### Installation & Setup

1. **Build the Backend Services**:
   Run the build script in the root directory:
   ```cmd
   build.bat
   ```
   *This packages all services into executable JAR files.*

2. **Start the Backend**:
   Start the services in the following order (allow a few seconds between each):
   ```cmd
   java -jar eureka-server/target/eureka-server-0.0.1-SNAPSHOT.jar
   java -jar api-gateway/target/api-gateway-0.0.1-SNAPSHOT.jar
   java -jar user-service/target/user-service-0.0.1-SNAPSHOT.jar
   java -jar inventory-service/target/inventory-service-0.0.1-SNAPSHOT.jar
   java -jar order-service/target/order-service-0.0.1-SNAPSHOT.jar
   ```

3. **Start the Frontend**:
   ```bash
   cd oms-frontend
   npm install
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📊 Monitoring

- **Eureka Dashboard**: [http://localhost:8761](http://localhost:8761)
- **API Gateway**: [http://localhost:8080](http://localhost:8080)

## 🛡️ Circuit Breaker Configuration

The Order Service uses **Resilience4j** to handle failures in the Inventory or User services.
- **Sliding Window**: 10 calls
- **Failure Threshold**: 50%
- **Wait Duration in Open State**: 5 seconds
- **Fallback**: Returns a "FAILED (Fallback: ...)" status to the UI.

## 📝 Troubleshooting

### Port Conflicts
If you encounter `Address already in use`, run this to clear stray Java processes:
```powershell
Stop-Process -Name java -Force
```

### CORS Issues
The API Gateway is pre-configured to allow requests from `http://localhost:5173`. If you change the frontend port, update `api-gateway/src/main/resources/application.yml`.
