# Project Context: Zephyr - Multi-Cloud Deployment and Monitoring Platform

## Project Goal
To build a multi-cloud deployment and monitoring platform similar to Vercel/Netlify, named "Zephyr". It will provide users with storage and PaaS-like services using Azure and AWS. A key architectural decision is to implement a virtualization layer (containerization via Docker) on VMs to host multiple user projects, rather than directly using managed PaaS services for each deployment.

## Core Features (from Product Description)
- Automates deployment of frontend and backend applications.
- Seamless integration with multiple major cloud providers (AWS, Azure).
- CI/CD pipeline for automatic builds and deployments on code commits.
- Built-in uptime monitoring system with real-time status checks and alerts.

## Architectural Approach
- **Control Plane (Backend API):** Your existing Node.js/TypeScript backend will serve as the central API for user management, project management, Git integration, and triggering deployments.
- **Build Engine:** A separate worker service will handle building user applications. It will clone Git repositories, detect frameworks, generate Dockerfiles, build Docker images, and push them to a container registry.
- **Deployment Engine:** This component will provision cloud infrastructure (Azure VMs initially, using ARM/Bicep templates and `cloud-init` scripts) and deploy the Dockerized user applications onto these VMs.
- **Routing & Monitoring:** A central reverse proxy (e.g., Traefik) will dynamically route traffic to user applications. A monitoring service will periodically check application health and send alerts.

## Current Phase / Next Steps
We are currently focusing on **Phase 1: The Control Plane**.
The immediate next step is to:
1.  Define a `Project` schema in `src/schema/`.
2.  Implement the basic CRUD API endpoints (`POST`, `GET`, `DELETE` for `/api/v2.0/projects`) within your existing backend structure (controllers, services, repositories).
3.  Write unit tests for these new endpoints.