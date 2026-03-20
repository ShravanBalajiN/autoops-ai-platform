const simpleGit = require("simple-git");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");
const Project = require("../models/Project");

const deployProjectRepo = async (repoUrl, projectId) => {

  const projectPath = path.join(
    __dirname,
    "..",
    "deployments",
    projectId.toString()
  );

  console.log("CLONE PATH:", projectPath);

  try {

    // ⭐ STATUS → CLONING
    await Project.findByIdAndUpdate(projectId, {
      status: "cloning",
    });

    global.io.emit("deploymentStatus", {
      projectId,
      status: "cloning",
    });

    await simpleGit().clone(repoUrl, projectPath);
    console.log("✅ Repo Cloned");

    // ⭐ detect dockerfile
    let buildContext = projectPath;

    const items = fs.readdirSync(projectPath);

    for (let item of items) {
      const possible = path.join(projectPath, item, "Dockerfile");
      if (fs.existsSync(possible)) {
        buildContext = path.join(projectPath, item);
        console.log("⚡ Dockerfile found inside:", item);
        break;
      }
    }

    // ⭐ STATUS → BUILDING
    await Project.findByIdAndUpdate(projectId, {
      status: "building",
    });

    global.io.emit("deploymentStatus", {
      projectId,
      status: "building",
    });

    exec(
      `docker build -t autoops-${projectId} "${buildContext}"`,
      (err, stdout, stderr) => {

        if (err) {

          console.error("❌ Docker build failed", stderr);

          Project.findByIdAndUpdate(projectId, {
            status: "failed",
          });

          global.io.emit("deploymentStatus", {
            projectId,
            status: "failed",
          });

          return;
        }

        console.log("✅ Docker Image Built");

        const randomPort = Math.floor(3000 + Math.random() * 1000);

        exec(
          `docker run -d -p ${randomPort}:8080 autoops-${projectId}`,
          async (err2) => {

            if (err2) {

              console.error("❌ Container run failed");

              await Project.findByIdAndUpdate(projectId, {
                status: "failed",
              });

              global.io.emit("deploymentStatus", {
                projectId,
                status: "failed",
              });

              return;
            }

            console.log("🚀 Container Running on port", randomPort);

            await Project.findByIdAndUpdate(projectId, {
              deploymentUrl: `http://localhost:${randomPort}`,
              status: "running",
            });

            global.io.emit("deploymentStatus", {
              projectId,
              status: "running",
            });

          }
        );

      }
    );

  } catch (error) {

    console.error("❌ Deployment Failed", error);

    await Project.findByIdAndUpdate(projectId, {
      status: "failed",
    });

    global.io.emit("deploymentStatus", {
      projectId,
      status: "failed",
    });

  }

};

module.exports = deployProjectRepo;