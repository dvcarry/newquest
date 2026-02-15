import { Router } from "express";
import { 
  getRandomReplica, 
  getRandomReplicaByType, 
  getAllReplicas,
  updateReplica,
  deleteReplica
} from "../controllers/replicaController";

const router = Router();

// GET /api/replicas - получить все реплики
router.get("/", getAllReplicas);

// GET /api/replicas/random - получить случайную реплику
router.get("/random", getRandomReplica);

// GET /api/replicas/random-by-type - получить случайную реплику по типу
router.get("/random-by-type", getRandomReplicaByType);

// PUT /api/replicas/:id - обновить реплику
router.put("/:id", updateReplica);

// DELETE /api/replicas/:id - удалить реплику
router.delete("/:id", deleteReplica);

export default router;