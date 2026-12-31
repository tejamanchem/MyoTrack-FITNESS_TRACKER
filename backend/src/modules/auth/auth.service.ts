import bcrypt from 'bcryptjs';
import { prisma } from '../../lib/prisma';
import { hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from '../../lib/jwt';
import { AppError } from '../../middleware/errorHandler';

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  avatarColor: true,
  heightCm: true,
  currentWeightKg: true,
  goal: true,
  weightUnit: true,
  distanceUnit: true,
  activityLevel: true,
  streakDays: true,
  calorieTarget: true,
  proteinTargetG: true,
  carbsTargetG: true,
  fatTargetG: true,
  onboardedAt: true,
  createdAt: true,
} as const;

async function issueSessionTokens(user: { id: string; email: string; role: 'USER' | 'ADMIN' }) {
  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role });
  const refresh = signRefreshToken(user.id);
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: refresh.tokenHash,
      expiresAt: refresh.expiresAt,
    },
  });
  return { accessToken, refreshToken: refresh.token };
}

export const authService = {
  async register(input: { email: string; password: string; name: string }) {
    const email = input.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) throw new AppError(409, 'Email is already registered', 'EMAIL_EXISTS');

    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await prisma.user.create({
      data: { email, passwordHash, name: input.name },
      select: SAFE_USER_SELECT,
    });

    const tokens = await issueSessionTokens({ id: user.id, email: user.email, role: user.role });
    return { user, ...tokens };
  },

  async login(input: { email: string; password: string }) {
    const email = input.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');

    const ok = await bcrypt.compare(input.password, user.passwordHash);
    if (!ok) throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');

    const tokens = await issueSessionTokens({ id: user.id, email: user.email, role: user.role });
    const safeUser = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: SAFE_USER_SELECT });
    return { user: safeUser, ...tokens };
  },

  async refresh(refreshToken: string) {
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError(401, 'Invalid or expired refresh token', 'REFRESH_INVALID');
    }

    const tokenHash = hashToken(refreshToken);
    const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new AppError(401, 'Refresh token revoked or expired', 'REFRESH_REVOKED');
    }

    const user = await prisma.user.findUnique({ where: { id: decoded.sub } });
    if (!user) throw new AppError(401, 'User not found', 'USER_NOT_FOUND');

    // Rotate refresh token atomically
    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
    const tokens = await issueSessionTokens({ id: user.id, email: user.email, role: user.role });
    return tokens;
  },

  async logout(refreshToken: string) {
    const tokenHash = hashToken(refreshToken);
    await prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  },
};
