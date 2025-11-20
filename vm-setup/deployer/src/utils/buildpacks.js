import fs from "fs/promises";
import path from "path";

/**
 * Generate a Dockerfile based on project contents and user-provided scripts
 * @param {string} projectPath - Path to project root
 * @param {Object} options - Build options
 * @param {string} options.installCommand - Custom install command
 * @param {string} options.startCommand - Custom start command
 * @param {number} options.port - Internal port
 * @returns {Promise<string>} Generated Dockerfile content
 */
export async function detectAndGenerateDockerfile(projectPath, options = {}) {
  const { installCommand, startCommand, port = 3000 } = options;
  
  try {
    const files = await fs.readdir(projectPath);
    
    // 1. Node.js
    if (files.includes("package.json")) {
      return generateNodeDockerfile(installCommand, startCommand, port);
    }

    // 2. Python
    if (files.includes("requirements.txt") || files.includes("Pipfile")) {
      return generatePythonDockerfile(installCommand, startCommand, port);
    }

    // 3. Static HTML
    if (files.includes("index.html")) {
      return generateStaticDockerfile();
    }

    throw new Error("Could not detect project type. Please add a Dockerfile or specify install/start commands.");
  } catch (error) {
    throw error;
  }
}

function generateNodeDockerfile(installCmd, startCmd, port) {
  const install = installCmd || "npm install";
  const start = startCmd || "npm start";
  
  return `
FROM node:18-alpine
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN ${install}

# Copy application code
COPY . .

# Expose port
ENV PORT=${port}
EXPOSE ${port}

# Start application
CMD ${start}
`;
}

function generatePythonDockerfile(installCmd, startCmd, port) {
  const install = installCmd || "pip install -r requirements.txt";
  const start = startCmd || "python app.py";
  
  return `
FROM python:3.9-slim
WORKDIR /app

# Copy requirements
COPY requirements.txt* Pipfile* ./

# Install dependencies
RUN ${install}

# Copy application code
COPY . .

# Expose port
ENV PORT=${port}
EXPOSE ${port}

# Start application
CMD ${start}
`;
}

function generateStaticDockerfile() {
  return `
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
`;
}

/**
 * Auto-detect install and start commands based on project type
 */
export async function detectCommands(projectPath) {
  try {
    const files = await fs.readdir(projectPath);
    
    // Node.js
    if (files.includes("package.json")) {
      const packageJson = JSON.parse(
        await fs.readFile(path.join(projectPath, "package.json"), "utf8")
      );
      
      return {
        installCommand: "npm install",
        startCommand: packageJson.scripts?.start 
          ? "npm start" 
          : packageJson.scripts?.dev 
          ? "npm run dev" 
          : "node index.js",
        detectedType: "nodejs"
      };
    }
    
    // Python
    if (files.includes("requirements.txt")) {
      return {
        installCommand: "pip install -r requirements.txt",
        startCommand: files.includes("app.py") 
          ? "python app.py" 
          : files.includes("main.py")
          ? "python main.py"
          : "python server.py",
        detectedType: "python"
      };
    }
    
    // Static
    if (files.includes("index.html")) {
      return {
        installCommand: null,
        startCommand: null,
        detectedType: "static"
      };
    }
    
    return {
      installCommand: null,
      startCommand: null,
      detectedType: "unknown"
    };
  } catch (error) {
    return {
      installCommand: null,
      startCommand: null,
      detectedType: "unknown"
    };
  }
}
