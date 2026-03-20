const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
  },

  repoUrl: {
    type: String,
    required: true,
  },

  status: {
    type: String,
    enum: ["created", "cloning", "building", "running", "failed"],
    default: "created",
  },

  deploymentUrl: {
    type: String,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  }

});

module.exports = mongoose.model("Project", projectSchema);