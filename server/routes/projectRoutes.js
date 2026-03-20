const express = require("express");
const router = express.Router();
const { deployProject } = require("../controllers/projectController");
const { getDeploymentLogs } = require("../controllers/projectController");
const {
  createProject,
  getProjects,
} = require("../controllers/projectController");

router.post("/", createProject);
router.get("/", getProjects);
router.post("/:id/deploy", deployProject);
router.get("/:id/logs", getDeploymentLogs);
module.exports = router;