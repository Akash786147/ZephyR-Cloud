import Docker from "dockerode";

let dockerInstance = null;

/**
 * Initialize Docker client
 * @param {string} socketPath - Docker socket path
 * @returns {Docker} Docker instance
 */
export function initializeDocker(socketPath = "/var/run/docker.sock") {
  if (!dockerInstance) {
    dockerInstance = new Docker({ socketPath });
    console.log("✅ Docker client initialized");
  }
  return dockerInstance;
}

/**
 * Get Docker instance
 * @returns {Docker} Docker instance
 */
export function getDocker() {
  if (!dockerInstance) {
    return initializeDocker();
  }
  return dockerInstance;
}


