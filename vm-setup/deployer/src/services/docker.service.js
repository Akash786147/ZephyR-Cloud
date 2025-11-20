import { getDocker } from "../config/docker.js";

/**
 * Docker Service
 * Handles all Docker operations for container management
 */
export class DockerService {
  constructor() {
    this.docker = getDocker();
  }

  /**
   * Pull Docker image
   */
  async pullImage(image) {
    return new Promise((resolve, reject) => {
      this.docker.pull(image, (err, stream) => {
        if (err) return reject(err);

        this.docker.modem.followProgress(
          stream,
          (err) => (err ? reject(err) : resolve()),
          (event) => {
            if (event.status) {
              console.log(`Pull ${image}: ${event.status}${event.progress || ""}`);
            }
          }
        );
      });
    });
  }

  /**
   * Create a container (simplified - no Traefik labels)
   */
  async createContainer(options) {
    const { name, image, env, internalPort } = options;

    const container = await this.docker.createContainer({
      Image: image,
      name,
      Env: this.formatEnv(env),
      ExposedPorts: {
        [`${internalPort}/tcp`]: {}
      },
      HostConfig: {
        RestartPolicy: { Name: "unless-stopped" },
        NetworkMode: "zephyr-network",
        PortBindings: {
          [`${internalPort}/tcp`]: [{ HostPort: "0" }] // Random host port
        }
      },
    });

    return container;
  }

  /**
   * Start a container
   */
  async startContainer(containerName) {
    const container = this.docker.getContainer(containerName);
    await container.start();
    return container;
  }

  /**
   * Stop a container
   */
  async stopContainer(containerName) {
    const container = this.docker.getContainer(containerName);
    await container.stop();
    return container;
  }

  /**
   * Remove a container
   */
  async removeContainer(containerName, force = false) {
    const container = this.docker.getContainer(containerName);
    await container.remove({ force });
  }

  /**
   * Check if container exists
   */
  async containerExists(containerName) {
    try {
      const containers = await this.docker.listContainers({ all: true });
      return containers.some((c) =>
        c.Names.some((n) => n === `/${containerName}`)
      );
    } catch (error) {
      return false;
    }
  }

  /**
   * Get container info
   */
  async getContainerInfo(containerName) {
    try {
      const container = this.docker.getContainer(containerName);
      return await container.inspect();
    } catch (error) {
      return null;
    }
  }

  /**
   * List all app containers
   */
  async listAppContainers() {
    const containers = await this.docker.listContainers({ all: true });
    return containers.filter((c) => c.Names.some((n) => n.startsWith("/app-")));
  }

  /**
   * Get container logs
   */
  async getContainerLogs(containerName, options = {}) {
    const { lines = 100, timestamps = true } = options;

    const container = this.docker.getContainer(containerName);
    const logs = await container.logs({
      stdout: true,
      stderr: true,
      tail: lines,
      timestamps,
    });

    return logs.toString("utf8");
  }

  /**
   * Get container port mapping
   */
  async getContainerPort(containerName) {
    try {
      const info = await this.getContainerInfo(containerName);
      if (!info || !info.NetworkSettings || !info.NetworkSettings.Ports) {
        return null;
      }
      
      // Get the first mapped port
      const ports = info.NetworkSettings.Ports;
      const portKeys = Object.keys(ports);
      if (portKeys.length > 0 && ports[portKeys[0]]) {
        return ports[portKeys[0]][0].HostPort;
      }
      
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Format environment variables for Docker
   */
  formatEnv(env) {
    if (!env || typeof env !== "object") return [];
    return Object.entries(env).map(([key, value]) => `${key}=${value}`);
  }

  /**
   * Stop and remove container safely
   */
  async stopAndRemove(containerName) {
    try {
      await this.stopContainer(containerName);
    } catch (error) {
      console.log(`Container ${containerName} already stopped or not running`);
    }

    await this.removeContainer(containerName);
  }
}
