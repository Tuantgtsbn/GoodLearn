import { betterAuth } from 'better-auth';
import {
    BETTER_AUTH_SECRET,
    BETTER_AUTH_URL,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
} from '@src/config/constants';
import { CustomError, ErrorType } from '@src/core/Error';

const missingGoogleConfig = !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET;

const socialProviders =
    GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
        ? {
              google: {
                  clientId: GOOGLE_CLIENT_ID,
                  clientSecret: GOOGLE_CLIENT_SECRET,
                  prompt: 'select_account' as const,
                  scope: ['email', 'profile'],
              },
          }
        : undefined;

const auth = betterAuth({
    secret: BETTER_AUTH_SECRET || 'better-auth-secret',
    baseURL: BETTER_AUTH_URL,
    socialProviders,
});

type BetterAuthGoogleUser = {
    id?: string;
    email?: string;
    name?: string;
    image?: string | null;
};

const decodeJwtPayload = (token: string): Record<string, any> | null => {
    const parts = token.split('.');
    if (parts.length < 2 || !parts[1]) return null;

    try {
        const payload = Buffer.from(parts[1], 'base64url').toString('utf-8');
        return JSON.parse(payload);
    } catch {
        return null;
    }
};

export type VerifiedGoogleProfile = {
    providerUserId: string;
    email: string;
    fullName: string;
    avatarUrl?: string;
};

export const verifyGoogleIdTokenWithBetterAuth = async (
    idToken: string
): Promise<VerifiedGoogleProfile> => {
    if (missingGoogleConfig) {
        throw new CustomError(
            ErrorType.INTERNAL_ERROR,
            'Google OAuth chưa được cấu hình'
        );
    }

    const result = await auth.api.signInSocial({
        body: {
            provider: 'google',
            disableRedirect: true,
            idToken: {
                token: idToken,
            },
        },
    });

    const user =
        result && 'user' in result
            ? ((result.user || {}) as BetterAuthGoogleUser)
            : ({} as BetterAuthGoogleUser);
    const tokenPayload = decodeJwtPayload(idToken);

    const providerUserId =
        tokenPayload?.sub || user.id || tokenPayload?.email || user.email;

    const email = tokenPayload?.email || user.email;

    if (!providerUserId || !email) {
        throw new CustomError(
            ErrorType.UNAUTHORIZED,
            'Không xác thực được tài khoản Google'
        );
    }

    return {
        providerUserId,
        email,
        fullName: user.name || tokenPayload?.name || email.split('@')[0],
        avatarUrl: user.image || tokenPayload?.picture,
    };
};
