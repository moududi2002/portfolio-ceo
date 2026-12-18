import { type CanActivate, type ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service.js";

export const SESSION_COOKIE = "portfolio_session";
export const ADMIN_HEADER = "x-portfolio-admin";

/**
 * Other sites (including other subdomains) cannot add a custom header without a
 * CORS preflight, which this API never answers. That stops cross-site requests.
 */
export function requireAdminHeader(request: Request) {
  if (request.method !== "GET" && request.headers[ADMIN_HEADER] !== "1") {
    throw new ForbiddenException("Request blocked");
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { admin?: { email: string } }>();
    requireAdminHeader(request);
    request.admin = await this.auth.check(request.cookies?.[SESSION_COOKIE]);
    return true;
  }
}
