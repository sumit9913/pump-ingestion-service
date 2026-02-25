import { Router } from "express";
import type { ReadingsController } from "./ReadingsController";

export const createReadingsRouter = (controller: ReadingsController): Router => {
  const router = Router();
  /**
   * @openapi
   * /api/v1/pumps/{pumpId}/readings:
  *   get:
  *     summary: Fetch pump readings for a tenant
  *     tags:
  *       - Readings
  *     security:
  *       - bearerAuth: []
  *     parameters:
  *       - in: path
  *         name: pumpId
  *         required: true
  *         schema:
  *           type: string
  *         description: The pump ID
  *       - in: header
  *         name: x-tenant-id
  *         required: true
  *         schema:
  *           type: string
  *         description: The tenant/customer ID
  *     responses:
  *       200:
  *         description: List of readings
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 readings:
  *                   type: array
  *                   items:
  *                     type: object
  *                     properties:
  *                       id:
  *                         type: string
  *                       tenantId:
  *                         type: string
  *                       pumpId:
  *                         type: string
  *                       timestamp:
  *                         type: string
  *                       status:
  *                         type: string
  *                       metrics:
  *                         type: object
  *                       receivedAt:
  *                         type: string
   *   post:
   *     summary: Ingest a new pump reading (schema-less)
   *     tags:
   *       - Readings
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: pumpId
   *         required: true
   *         schema:
   *           type: string
   *         description: The pump ID
   *       - in: header
   *         name: x-tenant-id
   *         required: true
   *         schema:
   *           type: string
   *         description: The tenant/customer ID
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             description: Dynamic sensor data. Must include a timestamp (ISO format).
   *             example:
   *               timestamp: "2026-02-24T10:00:00.000Z"
   *               pressure: 10
   *               temp: 25
   *     responses:
   *       201:
   *         description: Reading ingested
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 id:
   *                   type: string
   *       400:
   *         description: Invalid payload
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *       401:
   *         description: Unauthorized
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *       500:
   *         description: Internal server error
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   */
  router.get("/api/v1/pumps/:pumpId/readings", controller.getReadings);
  router.post("/api/v1/pumps/:pumpId/readings", controller.postReading);
  return router;
};