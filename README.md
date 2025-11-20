# Zephyr Backend & Infrastructure

This directory contains the backend services and infrastructure configuration for the Zephyr platform.

## 📂 Directory Structure

- **[vm-setup/](./vm-setup/)** - **Start Here!** Contains the deployment engine, setup scripts, and documentation for the single-VM setup.
  - **[vm-setup/deployer/](./vm-setup/deployer/)** - Source code for the Node.js Deployment API (MVC architecture).
  - **[vm-setup/docker-compose.yml](./vm-setup/docker-compose.yml)** - Production infrastructure configuration.
  - **[vm-setup/SETUP_GUIDE.md](./vm-setup/SETUP_GUIDE.md)** - Step-by-step deployment guide.

- **[docs/](./docs/)** - Project context and architectural references.
  - `project_context.md` - High-level project goals.
  - `azure-functions-vm-context.md` - Azure specific context.

## 🚀 Getting Started

1. Go to the `vm-setup` directory:
   ```bash
   cd vm-setup
   ```

2. Follow the **[Quick Start Guide](./vm-setup/QUICKSTART.md)** to get up and running in 5 minutes.

3. For detailed architecture information, read **[ARCHITECTURE.md](./vm-setup/ARCHITECTURE.md)**.


# ZephyR-Cloud
