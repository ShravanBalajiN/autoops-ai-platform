const Project = require("../models/Project");

const DeploymentLog = require("../models/DeploymentLog");
const deployProjectRepo = require("../services/deployService");
exports.createProject = async (req, res) => {
  try {
    const { name, repoUrl } = req.body;

    const project = await Project.create({
      name,
      repoUrl,
    });

    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: "Error creating project" });
  }
};

exports.getProjects = async (req, res) => {
  try {

    const projects = await Project.find();
    res.json(projects);

  } catch (err) {

    console.log("🔥 REAL ERROR:", err);

    res.status(500).json({
      message: "Error fetching projects",
      error: err.message
    });

  }
};

exports.deployProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    project.status = "cloning";
    await project.save();
    deployProjectRepo(project.repoUrl, project._id);
    




    res.json({ message: "Deployment started" });
  } catch (err) {
    res.status(500).json({ message: "Deployment failed" });
  }
};

exports.getDeploymentLogs = async (req, res) => {
  try {
    const logs = await DeploymentLog.find({
      projectId: req.params.id,
    }).sort({ timestamp: 1 });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: "Error fetching logs" });
  }
};