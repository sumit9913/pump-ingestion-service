import swaggerUi from "swagger-ui-express";
import swaggerJSDoc from "swagger-jsdoc";
import { Express } from "express";

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Pump Ingestion Service API",
    version: "1.0.0",
    description: "API documentation for the Pump Ingestion & Integration Service."
  },
  servers: [
    { url: "http://localhost:3000", description: "Local server" }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    }
  },
  security: [{ bearerAuth: [] }]
};

const options = {
  swaggerDefinition,
  apis: [
    "./src/modules/readings/presentation/readings.routes.ts",
    "./src/modules/readings/presentation/ReadingsController.ts"
  ]
};

const swaggerSpec = swaggerJSDoc(options);

export function setupSwagger(app: Express) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
