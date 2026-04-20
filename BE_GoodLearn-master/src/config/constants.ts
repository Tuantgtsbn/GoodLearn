import * as dotenv from 'dotenv';

if (process.env.NODE_ENV !== 'production') {
    dotenv.config({
        path: `.env.${process.env.NODE_ENV || 'development'}`,
    });
}

const ACCESS_TOKEN_SECRET_KEY = process.env.ACCESS_TOKEN_SECRET_KEY;
const REFRESH_TOKEN_SECRET_KEY = process.env.REFRESH_TOKEN_SECRET_KEY;
const SESSION_SECRET_KEY = process.env.SESSION_SECRET_KEY;
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;
const BETTER_AUTH_SECRET = process.env.BETTER_AUTH_SECRET;
const BETTER_AUTH_URL = process.env.BETTER_AUTH_URL;
const OTP_EXPIRES_IN_SECONDS = Number(
    process.env.OTP_EXPIRES_IN_SECONDS || 300
);
const PORT = process.env.PORT;
const NODE_ENV = process.env.NODE_ENV;
const FRONTEND_URL = process.env.FRONTEND_URL;
const CORS_URL = process.env.CORS_URL;
const BACKEND_URL = process.env.BACKEND_URL;
const SEPAY_MERCHANT_ID = process.env.SEPAY_MERCHANT_ID;
const SEPAY_SECRET_KEY = process.env.SEPAY_SECRET_KEY;
const SEPAY_ENV = process.env.SEPAY_ENV || 'sandbox';
const ENABLE_QUOTA_ENFORCEMENT = ['1', 'true', 'yes', 'on'].includes(
    String(process.env.ENABLE_QUOTA_ENFORCEMENT || 'false').toLowerCase()
);

export {
    ACCESS_TOKEN_SECRET_KEY,
    REFRESH_TOKEN_SECRET_KEY,
    SESSION_SECRET_KEY,
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET,
    GOOGLE_REDIRECT_URI,
    RESEND_API_KEY,
    RESEND_FROM_EMAIL,
    BETTER_AUTH_SECRET,
    BETTER_AUTH_URL,
    OTP_EXPIRES_IN_SECONDS,
    PORT,
    NODE_ENV,
    FRONTEND_URL,
    CORS_URL,
    BACKEND_URL,
    SEPAY_MERCHANT_ID,
    SEPAY_SECRET_KEY,
    SEPAY_ENV,
    ENABLE_QUOTA_ENFORCEMENT,
};
