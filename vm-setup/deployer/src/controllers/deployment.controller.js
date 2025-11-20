import { DeploymentService } from "../services/deployment.service.js";
import { asyncHandler } from "../utils/helpers.js";

/**
 * Deployment Controller
 * Handles HTTP requests for deployment operations
 */
export class DeploymentController {
  constructor() {
    this.service = new DeploymentService();
  }

  /**
   * Deploy a new container
   * POST /deploy
   */
  deploy = asyncHandler(async (req, res) => {
    // Pass req.user to service
    const result = await this.service.deploy(req.body, req.user);
    res.json(result);
  });

  /**
   * List all deployments
   * GET /deployments
   */
  list = asyncHandler(async (req, res) => {
    const deployments = await this.service.listDeployments(req.user);
    res.json({
      success: true,
      deployments,
      count: deployments.length,
    });
  });

  /**
   * Get single deployment
   * GET /deployments/:subdomain
   */
  get = asyncHandler(async (req, res) => {
    const deployment = await this.service.getDeployment(req.params.subdomain, req.user);
    res.json({
      success: true,
      deployment,
    });
  });

  /**
   * Stop a deployment
   * POST /deployments/:subdomain/stop
   */
  stop = asyncHandler(async (req, res) => {
    const result = await this.service.stopDeployment(req.params.subdomain, req.user);
    res.json(result);
  });

  /**
   * Start a deployment
   * POST /deployments/:subdomain/start
   */
  start = asyncHandler(async (req, res) => {
    const result = await this.service.startDeployment(req.params.subdomain, req.user);
    res.json(result);
  });

  /**
   * Delete a deployment
   * DELETE /deployments/:subdomain
   */
  delete = asyncHandler(async (req, res) => {
    const result = await this.service.deleteDeployment(req.params.subdomain, req.user);
    res.json(result);
  });

  /**
   * Get deployment logs
   * GET /deployments/:subdomain/logs
   */
  logs = asyncHandler(async (req, res) => {
    const lines = parseInt(req.query.lines) || 100;
    const result = await this.service.getDeploymentLogs(req.params.subdomain, req.user, {
      lines,
    });
    res.json({
      success: true,
      ...result,
    });
  });

  /**
   * Get deployment history
   * GET /deployments/:subdomain/history
   */
  history = asyncHandler(async (req, res) => {
    const limit = parseInt(req.query.limit) || 50;
    const history = await this.service.getDeploymentHistory(
      req.params.subdomain,
      req.user,
      limit
    );
    res.json({
      success: true,
      history,
      count: history.length,
    });
  });
}
