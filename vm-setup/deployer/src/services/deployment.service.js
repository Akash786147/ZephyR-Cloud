import { DeploymentRepository } from "../repositories/deployment.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
import { DockerService } from "./docker.service.js";
import { BuilderService } from "./builder.service.js";
import { config } from "../config/env.js";
import { sanitizeSubdomain } from "../utils/helpers.js";
import { spawn } from "child_process";

// In-memory store for active ngrok processes
// Map<string, ChildProcess>
const activeTunnels = new Map();

/**
 * Deployment Service
 * Business logic for deployment operations (Simplified - No domains)
 */
export class DeploymentService {
  constructor() {
    this.repository = new DeploymentRepository();
    this.userRepository = new UserRepository();
    this.dockerService = new DockerService();
    this.builderService = new BuilderService();
  }

  /**
   * Helper: Check ownership
   */
  async checkOwnership(subdomain, user) {
    if (user.role === "admin") return true;

    const deployment = await this.repository.findBySubdomain(subdomain);
    if (!deployment) return true;

    if (deployment.userId !== user.id) {
      throw new Error("Forbidden: You do not own this deployment");
    }
    return true;
  }

  /**
   * Helper: Start ngrok tunnel using CLI
   */
  async startNgrok(port, name) {
    // If a tunnel with this name is already tracked in memory, kill it first
    if (activeTunnels.has(name)) {
        console.log(`Stopping existing tracked tunnel process for ${name}`);
        this.stopNgrok(name);
    }

    return new Promise((resolve, reject) => {
        console.log(`Spawning ngrok http ${port} for ${name}...`);
        
        // Spawn ngrok process
        // We use --log=stdout to capture the URL
        const ngrokProcess = spawn("ngrok", ["http", port.toString(), "--log=stdout"]);
        
        let urlFound = false;

        ngrokProcess.stdout.on("data", (data) => {
            const line = data.toString();
            // Look for url=https://...
            const match = line.match(/url=(https:\/\/[a-zA-Z0-9-]+\.ngrok-free\.app)/);
            if (match && !urlFound) {
                urlFound = true;
                const url = match[1];
                console.log(`Ngrok URL found for ${name}: ${url}`);
                
                // Store process reference
                activeTunnels.set(name, ngrokProcess);
                
                resolve(url);
            }
        });

        ngrokProcess.stderr.on("data", (data) => {
            // ngrok writes some logs to stderr too, helpful for debugging
            // console.error(`[ngrok err] ${data}`); 
        });

        ngrokProcess.on("error", (err) => {
            console.error(`Failed to spawn ngrok: ${err.message}`);
            if (!urlFound) reject(err);
        });

        ngrokProcess.on("close", (code) => {
            console.log(`ngrok process for ${name} exited with code ${code}`);
            activeTunnels.delete(name);
            if (!urlFound) resolve(null); // Resolve null if it died before finding URL
        });

        // Timeout after 10 seconds if no URL found
        setTimeout(() => {
            if (!urlFound) {
                console.warn(`Timeout waiting for ngrok URL for ${name}`);
                // Don't kill it immediately, maybe it's just slow? 
                // But usually if it's not up in 10s, it failed.
                // Let's kill it to be safe and reject.
                ngrokProcess.kill();
                activeTunnels.delete(name);
                resolve(null);
            }
        }, 10000);
    });
  }

  /**
   * Helper: Stop ngrok tunnel
   */
  async stopNgrok(identifier) {
    // identifier can be the name (from our map) or the URL (from DB)
    // We prioritize cleaning up by name if we have it.
    
    // If passed a URL, we might not know the PID if the server restarted.
    // But user said server won't restart.
    
    // However, the callers pass 'tunnel-subdomain' or the url.
    // Let's try to find by name first.
    
    // If identifier starts with http, it's a URL. 
    // We can't easily map URL back to PID unless we stored it.
    // BUT, we are passing `tunnel-${sanitizedSubdomain}` in many places.
    
    if (activeTunnels.has(identifier)) {
        const proc = activeTunnels.get(identifier);
        proc.kill();
        activeTunnels.delete(identifier);
        console.log(`Killed ngrok process for ${identifier}`);
        return;
    }

    // If we didn't find it by name, and it's a URL, we can't really kill it via CLI process handle.
    // But since we are using names consistently in this service logic:
    // construct the name from the subdomain if possible.
    // The `stopDeployment` method calls this with `tunnel-subdomain` logic usually?
    // Actually `stopDeployment` calls it with URL currently in the code I wrote previously.
    
    // I need to update stopDeployment to pass the name instead of URL, 
    // or handle the mapping.
    
    console.warn(`Could not find active tunnel process for ${identifier}`);
  }

  /**
   * Deploy a new container or update existing one
   */
  async deploy(deploymentData, user) {
    const { 
      subdomain, 
      image, 
      repoUrl, 
      branch = "main", 
      internalPort = 3000, 
      env = {}, 
      replaceExisting = false,
      installCommand,
      startCommand
    } = deploymentData;

    const sanitizedSubdomain = sanitizeSubdomain(subdomain);
    
    // Check ownership
    const existingDeployment = await this.repository.findBySubdomain(sanitizedSubdomain);
    if (existingDeployment && existingDeployment.userId !== user.id && user.role !== "admin") {
      throw new Error("Forbidden: You do not own this deployment");
    }

    // Handle env merging
    let finalEnv = { ...env };
    if (Object.keys(env).length === 0 && existingDeployment) {
      finalEnv = existingDeployment.env;
    }

    const containerName = `app-${sanitizedSubdomain}`;
    // Unique ngrok tunnel name used for map key
    const tunnelName = `tunnel-${sanitizedSubdomain}`;

    // Determine Image Source
    let finalImage = image;
    const sourceType = repoUrl ? "git" : "image";

    if (sourceType === "git") {
      finalImage = `zephyr-builds/${sanitizedSubdomain}:latest`;
      await this.builderService.buildImage(repoUrl, branch, finalImage, {
        installCommand,
        startCommand,
        port: internalPort
      });
    }

    if (!finalImage) {
      throw new Error("Either 'image' or 'repoUrl' must be provided");
    }

    // Check if container exists
    const exists = await this.dockerService.containerExists(containerName);

    if (exists && !replaceExisting) {
      throw new Error("Container already exists. Set replaceExisting=true to replace it.");
    }

    if (exists && replaceExisting) {
      // If replacing, stop old tunnel if exists
      await this.stopNgrok(tunnelName);
      await this.dockerService.stopAndRemove(containerName);
    }

    // Pull image (only if not built locally)
    if (sourceType === "image") {
      console.log(`Pulling image: ${finalImage}`);
      await this.dockerService.pullImage(finalImage);
    }

    // Create container (no Traefik labels)
    const container = await this.dockerService.createContainer({
      name: containerName,
      image: finalImage,
      env: finalEnv,
      internalPort,
    });

    // Start container
    await container.start();
    console.log(`Container started: ${containerName}`);

    // Get assigned port
    const hostPort = await this.dockerService.getContainerPort(containerName);
    
    // Start ngrok tunnel
    let accessUrl = `http://localhost:${hostPort || internalPort}`;
    if (hostPort) {
      // Use the CLI spawn helper
      const ngrokUrl = await this.startNgrok(hostPort, tunnelName);
      if (ngrokUrl) {
        accessUrl = ngrokUrl;
      }
    }

    // Save to database
    let deploymentRecord = null;

    const dbData = {
      userId: user.id,
      subdomain: sanitizedSubdomain,
      containerName,
      sourceType,
      repoUrl,
      branch,
      image: finalImage,
      host: accessUrl.replace("https://", "").replace("http://", ""),
      internalPort,
      installCommand,
      startCommand,
      env: finalEnv,
      status: "active",
    };

    if (existingDeployment) {
      deploymentRecord = await this.repository.update(sanitizedSubdomain, dbData);
      
      await this.repository.logAction(
        deploymentRecord.id,
        "redeploy",
        "success",
        `Container ${containerName} redeployed from ${sourceType}`,
        { image: finalImage, repoUrl }
      );
    } else {
      deploymentRecord = await this.repository.create({
        ...dbData,
        metadata: { initialDeployment: true },
      });

      await this.repository.logAction(
        deploymentRecord.id,
        "deploy",
        "success",
        `Container ${containerName} deployed from ${sourceType}`,
        { image: finalImage, repoUrl }
      );
    }

    return {
      success: true,
      accessUrl,
      containerName,
      subdomain: sanitizedSubdomain,
      port: hostPort || internalPort,
      deploymentId: deploymentRecord?.id,
      message: "Deployment successful.",
    };
  }

  async listDeployments(user) {
    const options = {};
    if (user.role !== "admin") {
      options.userId = user.id;
    }
    
    const deployments = await this.repository.findAll(options);
    
    const enriched = await Promise.all(
      deployments.map(async (d) => {
        let containerStatus = "not_found";
        let running = false;
        let startedAt = null;
        let port = null;

        try {
          const info = await this.dockerService.getContainerInfo(d.containerName);
          if (info) {
            containerStatus = info.State.Status;
            running = info.State.Running;
            startedAt = info.State.StartedAt;
            port = await this.dockerService.getContainerPort(d.containerName);
          }
        } catch (e) {}

        const isNgrok = d.host.includes("ngrok");
        let accessUrl = null;
        if (isNgrok) {
             accessUrl = d.host.startsWith("http") ? d.host : `https://${d.host}`;
        } else if (port) {
             accessUrl = `http://localhost:${port}`;
        }

        return { 
          ...d, 
          containerStatus, 
          running, 
          startedAt,
          port,
          accessUrl
        };
      })
    );
    return enriched;
  }

  async getDeployment(subdomain, user) {
    const sanitizedSubdomain = sanitizeSubdomain(subdomain);
    const deployment = await this.repository.findBySubdomain(sanitizedSubdomain);
    if (!deployment) throw new Error("Deployment not found");
    
    if (deployment.userId !== user.id && user.role !== "admin") {
      throw new Error("Forbidden");
    }

    const info = await this.dockerService.getContainerInfo(deployment.containerName);
    const port = await this.dockerService.getContainerPort(deployment.containerName);
    
    const isNgrok = deployment.host.includes("ngrok");
    let accessUrl = null;
    if (isNgrok) {
         accessUrl = deployment.host.startsWith("http") ? deployment.host : `https://${deployment.host}`;
    } else if (port) {
         accessUrl = `http://localhost:${port}`;
    }

    return { 
      ...deployment, 
      containerStatus: info ? info.State.Status : "not_found", 
      running: info ? info.State.Running : false,
      port,
      accessUrl
    };
  }

  async stopDeployment(subdomain, user) {
    const sanitizedSubdomain = sanitizeSubdomain(subdomain);
    await this.checkOwnership(sanitizedSubdomain, user);
    
    const deployment = await this.repository.findBySubdomain(sanitizedSubdomain);
    if (!deployment) throw new Error("Deployment not found");

    // Stop ngrok tunnel by NAME
    await this.stopNgrok(`tunnel-${sanitizedSubdomain}`);

    await this.dockerService.stopContainer(deployment.containerName);
    await this.repository.updateStatus(sanitizedSubdomain, "stopped");
    await this.repository.logAction(deployment.id, "stop", "success", `Container ${deployment.containerName} stopped`);
    return { success: true, message: "Container stopped" };
  }

  async startDeployment(subdomain, user) {
    const sanitizedSubdomain = sanitizeSubdomain(subdomain);
    await this.checkOwnership(sanitizedSubdomain, user);

    const deployment = await this.repository.findBySubdomain(sanitizedSubdomain);
    if (!deployment) throw new Error("Deployment not found");

    await this.dockerService.startContainer(deployment.containerName);
    
    // Restart ngrok if needed
    const port = await this.dockerService.getContainerPort(deployment.containerName);
    const tunnelName = `tunnel-${sanitizedSubdomain}`;
    if (port) {
        const ngrokUrl = await this.startNgrok(port, tunnelName);
        if (ngrokUrl) {
             await this.repository.update(sanitizedSubdomain, { host: ngrokUrl.replace("https://", "").replace("http://", "") });
        }
    }

    await this.repository.updateStatus(sanitizedSubdomain, "active");
    await this.repository.logAction(deployment.id, "start", "success", `Container ${deployment.containerName} started`);
    return { success: true, message: "Container started" };
  }

  async deleteDeployment(subdomain, user) {
    const sanitizedSubdomain = sanitizeSubdomain(subdomain);
    await this.checkOwnership(sanitizedSubdomain, user);

    const deployment = await this.repository.findBySubdomain(sanitizedSubdomain);
    if (!deployment) throw new Error("Deployment not found");

    // Stop ngrok tunnel by NAME
    await this.stopNgrok(`tunnel-${sanitizedSubdomain}`);

    await this.repository.logAction(deployment.id, "delete", "success", `Container ${deployment.containerName} deleted`);
    await this.dockerService.stopAndRemove(deployment.containerName);
    await this.repository.delete(sanitizedSubdomain);
    return { success: true, message: "Deployment deleted" };
  }

  async getDeploymentLogs(subdomain, user, options = {}) {
    const sanitizedSubdomain = sanitizeSubdomain(subdomain);
    await this.checkOwnership(sanitizedSubdomain, user);

    const deployment = await this.repository.findBySubdomain(sanitizedSubdomain);
    if (!deployment) throw new Error("Deployment not found");

    const logs = await this.dockerService.getContainerLogs(deployment.containerName, options);
    return { logs };
  }

  async getDeploymentHistory(subdomain, user, limit = 50) {
    const sanitizedSubdomain = sanitizeSubdomain(subdomain);
    await this.checkOwnership(sanitizedSubdomain, user);

    const deployment = await this.repository.findBySubdomain(sanitizedSubdomain);
    if (!deployment) throw new Error("Deployment not found");

    return await this.repository.getLogs(deployment.id, limit);
  }
}
