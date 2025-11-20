import simpleGit from "simple-git";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { getDocker } from "../config/docker.js";
import { detectAndGenerateDockerfile, detectCommands } from "../utils/buildpacks.js";

export class BuilderService {
  constructor() {
    this.docker = getDocker();
  }

  /**
   * Clone repo and build Docker image
   * @param {string} repoUrl - Git repository URL
   * @param {string} branch - Git branch
   * @param {string} imageName - Docker image name
   * @param {Object} options - Build options
   * @param {string} options.installCommand - Custom install command
   * @param {string} options.startCommand - Custom start command
   * @param {number} options.port - Internal port
   */
  async buildImage(repoUrl, branch = "main", imageName, options = {}) {
    let tempDir = null;

    try {
      // 1. Create temporary directory
      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "zephyr-build-"));
      console.log(`Building in ${tempDir}`);

      // 2. Clone repository
      console.log(`Cloning ${repoUrl}#${branch}...`);
      const git = simpleGit();
      await git.clone(repoUrl, tempDir, ["--branch", branch, "--depth", "1"]);

      // 3. Auto-detect commands if not provided
      let installCommand = options.installCommand;
      let startCommand = options.startCommand;
      
      if (!installCommand || !startCommand) {
        console.log("Auto-detecting project type and commands...");
        const detected = await detectCommands(tempDir);
        installCommand = installCommand || detected.installCommand;
        startCommand = startCommand || detected.startCommand;
        console.log(`Detected: ${detected.detectedType}`);
        console.log(`Install: ${installCommand || "none"}`);
        console.log(`Start: ${startCommand || "none"}`);
      }

      // 4. Check/Generate Dockerfile
      const files = await fs.readdir(tempDir);
      if (!files.includes("Dockerfile")) {
        console.log("No Dockerfile found, generating...");
        const dockerfileContent = await detectAndGenerateDockerfile(tempDir, {
          installCommand,
          startCommand,
          port: options.port || 3000
        });
        await fs.writeFile(path.join(tempDir, "Dockerfile"), dockerfileContent);
        console.log("Generated Dockerfile");
        files.push("Dockerfile");
      }

      // 5. Build Image
      console.log(`Building image ${imageName}...`);
      const stream = await this.docker.buildImage(
        {
          context: tempDir,
          src: files,
        },
        {
          t: imageName,
        }
      );

      await new Promise((resolve, reject) => {
        this.docker.modem.followProgress(
          stream,
          (err, res) => (err ? reject(err) : resolve(res)),
          (event) => {
            if (event.stream) {
              process.stdout.write(event.stream);
            }
          }
        );
      });

      console.log(`✅ Successfully built ${imageName}`);
      return {
        success: true,
        imageName,
        installCommand,
        startCommand
      };

    } catch (error) {
      console.error("❌ Build failed:", error);
      throw error;
    } finally {
      // 6. Cleanup
      if (tempDir) {
        try {
          await fs.rm(tempDir, { recursive: true, force: true });
        } catch (e) {
          console.warn("Failed to cleanup temp dir:", e.message);
        }
      }
    }
  }
}
