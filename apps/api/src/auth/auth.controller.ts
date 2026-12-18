import { Body, Controller, Get, HttpCode, Post, Put, Req, Res, UseGuards } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Throttle, ThrottlerGuard } from "@nestjs/throttler";
import type { CookieOptions, Request, Response } from "express";
import { z } from "zod";
import type { Env } from "../common/env.js";
import { parseOrThrow } from "../common/validation.js";
import { AdminGuard, requireAdminHeader, SESSION_COOKIE } from "./admin.guard.js";
import { AuthService, newPasswordSchema, SESSION_DAYS } from "./auth.service.js";

const loginSchema = z.object({ email: z.string().max(200), password: z.string().max(200) });
const accountSchema = z.object({
  currentPassword: z.string().min(1, "Enter your current password").max(200),
  email: z.email("Enter a valid email address").transform((value) => value.toLowerCase()),
  newPassword: z.union([z.literal(""), newPasswordSchema]).default(""),
});

@Controller("auth")
export class AuthController {
  private readonly cookie: CookieOptions;

  constructor(
    private readonly auth: AuthService,
    config: ConfigService<Env, true>,
  ) {
    this.cookie = {
      httpOnly: true,
      sameSite: "strict",
      secure: config.get("SITE_URL", { infer: true }).startsWith("https://"),
      path: "/",
    };
  }

  @Post("login")
  @HttpCode(200)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 8, ttl: 5 * 60_000 } })
  async login(@Req() request: Request, @Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    requireAdminHeader(request);
    const { email, password } = parseOrThrow(loginSchema, body);
    this.setSession(response, await this.auth.login(email, password));
    return { ok: true };
  }

  @Post("logout")
  @HttpCode(200)
  logout(@Req() request: Request, @Res({ passthrough: true }) response: Response) {
    requireAdminHeader(request);
    response.clearCookie(SESSION_COOKIE, this.cookie);
    return { ok: true };
  }

  @Get("me")
  @UseGuards(AdminGuard)
  me(@Req() request: Request & { admin: { email: string } }) {
    return request.admin;
  }

  @Put("account")
  @UseGuards(ThrottlerGuard, AdminGuard)
  async account(@Body() body: unknown, @Res({ passthrough: true }) response: Response) {
    this.setSession(response, await this.auth.updateAccount(parseOrThrow(accountSchema, body)));
    return { ok: true };
  }

  private setSession(response: Response, token: string) {
    response.cookie(SESSION_COOKIE, token, { ...this.cookie, maxAge: SESSION_DAYS * 86_400_000 });
  }
}
