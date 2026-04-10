# Order & Go

Order & Go es una aplicación de restaurante que permite a los clientes hacer pedidos y a los administradores gestionar productos y pedidos.

Características principales
- Ver el menú de productos y realizar pedidos.
- Área de administración para crear/editar/eliminar productos.
- Gestión de pedidos (ver, aceptar/cancelar, estado).

Estructura del repositorio
- backend/orderandgo: API backend en Java Spring Boot
- frontend: Aplicación cliente en Ionic + Angular

Tecnologías
- Backend: Java, Spring Boot, Maven
- Frontend: Ionic Framework, Angular, TypeScript
- Comunicación: API REST (JSON)

Requisitos previos
- Java 17+ 
- Maven 
- Node.js 16+ y npm
- Ionic CLI (opcional, para desarrollo): `npm i -g @ionic/cli`

Configuración y ejecución

1) Backend

Desde la raíz del proyecto:

```bash
cd backend/orderandgo
# Usando el wrapper incluido
./mvnw spring-boot:run
# O con maven instalado
mvn spring-boot:run
```

El backend por defecto escucha en el puerto 8080 y la API base es `http://localhost:8080/api`.

2) Frontend (desarrollo)

```bash
cd frontend
npm install
# Si tienes Ionic CLI instalado
ionic serve
# O usar npm script si existe
npm run start
```

La aplicación frontend está configurada para apuntar por defecto a la API en `http://localhost:8080/api`. Puedes verificar/ajustar esto en `frontend/src/app/services/api.service.ts`.
