import { BadRequestException, Injectable, Logger, type OnApplicationBootstrap, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { InjectModel } from "@nestjs/mongoose";
import type { Model } from "mongoose";
import { z } from "zod";
import type { Env } from "../common/env.js";
import { ADMIN_ID, Admin } from "./admin.schema.js";
import { hashPassword, verifyPassword } from "./password.js";

export const SESSION_DAYS = 7;
export const newPasswordSchema = z.string().min(10, "Use at least 10 characters").max(200);

interface SessionPayload {
  sub: string;
  v: number;
}

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(Admin.name) private readonly admins: Model<Admin>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async onApplicationBootstrap() {
    if (await this.admins.exists({ _id: ADMIN_ID })) return;
    const email = this.config.get("ADMIN_EMAIL", { infer: true });
    const password = this.config.get("ADMIN_PASSWORD", { infer: true });
    if (!email || !newPasswordSchema.safeParse(password).success) {
      throw new Error("No admin yet. Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 10 characters) in apps/api/.env");
    }
    await this.admins.create({ _id: ADMIN_ID, email, passwordHash: await hashPassword(password) });
    this.logger.log(`Admin account created for ${email}`);
  }

  async login(email: string, password: string): Promise<string> {
    const admin = await this.admins.findById(ADMIN_ID).lean();
    // The password is checked even when the email is wrong, so both cases take the same time.
    const passwordOk = admin ? await verifyPassword(password, admin.passwordHash) : false;
    if (!admin || !passwordOk || admin.email !== email.trim().toLowerCase()) {
      throw new UnauthorizedException("Email or password is incorrect");
    }
    return this.sign(admin.sessionVersion);
  }

  async check(token: string | undefined): Promise<{ email: string }> {
    const expired = new UnauthorizedException("Sign in to continue");
    if (!token) throw expired;
    const payload = await this.jwt.verifyAsync<SessionPayload>(token).catch(() => null);
    const admin = payload ? await this.admins.findById(ADMIN_ID).lean() : null;
    if (!payload || !admin || payload.sub !== ADMIN_ID || payload.v !== admin.sessionVersion) throw expired;
    return { email: admin.email };
  }

  /** Changes email and, if given, the password. Returns a fresh token for this browser. */
  async updateAccount(input: { currentPassword: string; email: string; newPassword: string }): Promise<string> {
    const admin = await this.admins.findById(ADMIN_ID);
    if (!admin || !(await verifyPassword(input.currentPassword, admin.passwordHash))) {
      throw new BadRequestException({ message: "Check the highlighted fields", errors: { currentPassword: "Current password is incorrect" } });
    }
    admin.email = input.email;
    if (input.newPassword) {
      admin.passwordHash = await hashPassword(input.newPassword);
      admin.sessionVersion += 1;
    }
    await admin.save();
    return this.sign(admin.sessionVersion);
  }

  async resetPassword(password: string): Promise<string> {
    const admin = await this.admins.findByIdAndUpdate(
      ADMIN_ID,
      { $set: { passwordHash: await hashPassword(password) }, $inc: { sessionVersion: 1 } },
      { returnDocument: "after" },
    );
    if (!admin) throw new Error("There is no admin account yet");
    return admin.email;
  }

  private sign(version: number) {
    const payload: SessionPayload = { sub: ADMIN_ID, v: version };
    return this.jwt.signAsync(payload, { expiresIn: `${SESSION_DAYS}d` });
  }
}
