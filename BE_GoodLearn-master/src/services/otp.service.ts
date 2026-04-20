import { compareCode, hashCode } from '@src/helpers/generateCode';
import prisma from '@src/config/prisma';
import mailService from './mail.service';
import { randomInt } from 'crypto';
import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { RESEND_FROM_EMAIL } from '@src/config/constants';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_OTP_TYPE: OTPType = 'REGISTER_ACCOUNT';

export type OTPType = 'REGISTER_ACCOUNT' | 'FORGOT_PASSWORD' | 'REGISTER';

interface IOTPGenerator {
    generate(length: number): string;
}

interface IOTPHasher {
    hash(otp: string): Promise<string>;
    verify(otp: string, hashedOTP: string): Promise<boolean>;
}

interface IOTPSender {
    send(
        to: string,
        otp: string,
        expiresInSeconds: number,
        options?: IOTPSendOptions
    ): Promise<boolean>;
}

export interface IOTPSendOptions {
    title?: string;
    templateName?: string;
    from?: string;
    templateVariables?: Record<string, string | number>;
    disableTemplateCache?: boolean;
}

interface IOTPStorage {
    save(
        userId: string | null,
        email: string,
        hashedOTP: string,
        type: OTPType,
        expiresInSeconds: number
    ): Promise<void>;
    get(email: string, type: OTPType): Promise<string | null>;
    verify(email: string, type: OTPType, otp: string): Promise<boolean>;
    delete(email: string, type: OTPType): Promise<void>;
    canResend(
        email: string,
        type: OTPType,
        cooldownSeconds: number
    ): Promise<boolean>;
}

class AlphanumericOTPGenerator implements IOTPGenerator {
    private readonly characters =
        'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

    generate(length: number): string {
        const charArray: string[] = [];
        for (let i = 0; i < length; i++) {
            const randomIndex = randomInt(0, this.characters.length);
            charArray.push(this.characters.charAt(randomIndex));
        }
        return charArray.join('');
    }
}

class NumericOTPGenerator implements IOTPGenerator {
    generate(length: number): string {
        const digits = '0123456789';
        const charArray: string[] = [];
        for (let i = 0; i < length; i++) {
            const randomIndex = randomInt(0, digits.length);
            charArray.push(digits.charAt(randomIndex));
        }
        return charArray.join('');
    }
}

class BCryptOTPHasher implements IOTPHasher {
    async hash(otp: string): Promise<string> {
        return await hashCode(otp);
    }

    async verify(otp: string, hashedOTP: string): Promise<boolean> {
        return await compareCode(otp, hashedOTP);
    }
}

class PrismaOTPStorage implements IOTPStorage {
    async save(
        userId: string | null,
        email: string,
        hashedOTP: string,
        type: OTPType,
        expiresInSeconds: number
    ): Promise<void> {
        await prisma.verificationCode.deleteMany({
            where: {
                email,
                type,
                used: false,
            },
        });

        await prisma.verificationCode.create({
            data: {
                userId,
                email,
                code: hashedOTP,
                type,
                expiresAt: new Date(Date.now() + expiresInSeconds * 1000),
                used: false,
                lastResendAt: new Date(),
            },
        });
    }

    async get(email: string, type: OTPType): Promise<string | null> {
        const record = await prisma.verificationCode.findFirst({
            where: {
                email,
                type,
                used: false,
                expiresAt: {
                    gt: new Date(),
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        return record ? record.code : null;
    }

    async verify(email: string, type: OTPType, otp: string): Promise<boolean> {
        const hashedOTP = await this.get(email, type);
        if (!hashedOTP) return false;

        const hasher = new BCryptOTPHasher();
        const isValid = await hasher.verify(otp, hashedOTP);

        if (isValid) {
            // Đánh dấu OTP đã sử dụng
            await prisma.verificationCode.updateMany({
                where: {
                    email,
                    type,
                    used: false,
                },
                data: {
                    used: true,
                },
            });
        }

        return isValid;
    }

    async delete(email: string, type: OTPType): Promise<void> {
        await prisma.verificationCode.deleteMany({
            where: {
                email,
                type,
            },
        });
    }

    async canResend(
        email: string,
        type: OTPType,
        cooldownSeconds: number
    ): Promise<boolean> {
        const record = await prisma.verificationCode.findFirst({
            where: {
                email,
                type,
                used: false,
            },
            orderBy: {
                lastResendAt: 'desc',
            },
        });

        if (!record || !record.lastResendAt) return true;

        const timeSinceLastResend = Date.now() - record.lastResendAt.getTime();
        return timeSinceLastResend >= cooldownSeconds * 1000;
    }
}

class EmailOTPSender implements IOTPSender {
    private templateCache: Map<string, string> = new Map();

    constructor(private readonly config: IEmailOTPSenderConfig = {}) {}

    private renderTemplate(
        template: string,
        templateVariables: Record<string, string | number>
    ): string {
        let renderedTemplate = template;

        for (const [key, value] of Object.entries(templateVariables)) {
            const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const placeholderPattern = new RegExp(
                `{{\\s*${escapedKey}\\s*}}`,
                'g'
            );
            renderedTemplate = renderedTemplate.replace(
                placeholderPattern,
                String(value)
            );
        }

        return renderedTemplate;
    }

    private async getTemplate(
        templateName: string,
        useCache: boolean = true
    ): Promise<string> {
        if (useCache && this.templateCache.has(templateName)) {
            return this.templateCache.get(templateName)!;
        }

        const templatePath = path.join(
            __dirname,
            `../templates/${templateName}.html`
        );
        const template = await readFile(templatePath, 'utf-8');

        if (useCache) {
            this.templateCache.set(templateName, template);
        }

        return template;
    }

    async send(
        to: string,
        otp: string,
        expiresInSeconds: number,
        options: IOTPSendOptions = {}
    ): Promise<boolean> {
        let templateName = 'verification-otp-email';

        try {
            templateName =
                options.templateName ||
                this.config.defaultTemplateName ||
                'verification-otp-email';

            const shouldCacheTemplate =
                options.disableTemplateCache !== undefined
                    ? !options.disableTemplateCache
                    : (this.config.cacheTemplates ??
                      process.env.NODE_ENV === 'production');

            const rawTemplate = await this.getTemplate(
                templateName,
                shouldCacheTemplate
            );
            const htmlTemplate = this.renderTemplate(rawTemplate, {
                OTP: otp,
                EXPIRE_IN: expiresInSeconds,
                ...(options.templateVariables || {}),
            });

            const fromEmail =
                options.from ||
                this.config.defaultFrom ||
                RESEND_FROM_EMAIL ||
                'onboarding@resend.dev';

            const subject =
                options.title ||
                this.config.defaultSubject ||
                'Mã OTP xác thực tài khoản';

            await mailService.getResendClient().emails.send({
                from: fromEmail,
                to: [to],
                subject,
                html: htmlTemplate,
            });

            console.log(
                `OTP email sent to ${to} using template: ${templateName}`
            );
            return true;
        } catch (error) {
            console.error('Error sending OTP email:', {
                to,
                templateName,
                error,
            });
            throw new Error('Failed to send OTP email');
        }
    }
}

class SMSOTPSender implements IOTPSender {
    async send(
        to: string,
        otp: string,
        expiresInSeconds: number
    ): Promise<boolean> {
        // TODO: Implement SMS sending logic
        console.log(
            `SMS OTP would be sent to ${to}: ${otp} (expires in ${expiresInSeconds}s)`
        );
        return true;
    }
}

interface IEmailOTPSenderConfig {
    defaultTemplateName?: string;
    defaultSubject?: string;
    defaultFrom?: string;
    cacheTemplates?: boolean;
}

type OTPSendInput = string | IOTPSendOptions;

export interface IOTPServiceConfig {
    otpLength?: number;
    expiresInSeconds?: number;
    resendCooldownSeconds?: number;
    defaultSendOptions?: IOTPSendOptions;
    emailSender?: IEmailOTPSenderConfig;
}

class OTPService {
    private readonly otpLength: number;
    private readonly expiresInSeconds: number;
    private readonly resendCooldownSeconds: number;
    private readonly defaultSendOptions: IOTPSendOptions;

    constructor(
        private generator: IOTPGenerator,
        private hasher: IOTPHasher,
        private sender: IOTPSender,
        private storage: IOTPStorage,
        config: IOTPServiceConfig = {}
    ) {
        this.otpLength = config.otpLength || 6;
        this.expiresInSeconds = config.expiresInSeconds || 300;
        this.resendCooldownSeconds = config.resendCooldownSeconds || 60;
        this.defaultSendOptions = config.defaultSendOptions || {};
    }

    private resolveSendOptions(sendInput?: OTPSendInput): IOTPSendOptions {
        const inputOptions: IOTPSendOptions =
            typeof sendInput === 'string'
                ? { title: sendInput }
                : sendInput || {};

        return {
            ...this.defaultSendOptions,
            ...inputOptions,
            templateVariables: {
                ...(this.defaultSendOptions.templateVariables || {}),
                ...(inputOptions.templateVariables || {}),
            },
        };
    }

    async createAndSend(
        email: string,
        type: OTPType = DEFAULT_OTP_TYPE,
        userId: string | null = null,
        sendInput?: OTPSendInput
    ): Promise<{ success: boolean; message: string; time: number }> {
        try {
            const canResend = await this.storage.canResend(
                email,
                type,
                this.resendCooldownSeconds
            );
            if (!canResend) {
                return {
                    time: this.expiresInSeconds,
                    success: false,
                    message: `Hãy đợi ${this.resendCooldownSeconds} giây trước khi yêu cầu OTP mới`,
                };
            }

            const otp = this.generator.generate(this.otpLength);

            const hashedOTP = await this.hasher.hash(otp);

            await this.storage.save(
                userId,
                email,
                hashedOTP,
                type,
                this.expiresInSeconds
            );

            const sendOptions = this.resolveSendOptions(sendInput);

            await this.sender.send(
                email,
                otp,
                this.expiresInSeconds,
                sendOptions
            );

            return {
                success: true,
                message: 'Đã gửi OTP thành công',
                time: this.expiresInSeconds,
            };
        } catch (error) {
            console.error('Failed to create/send OTP:', {
                email,
                type,
                error,
            });

            return {
                success: false,
                message: 'Gửi OTP thất bại. Vui lòng thử lại sau',
                time: this.expiresInSeconds,
            };
        }
    }

    async resend(
        email: string,
        type: OTPType = DEFAULT_OTP_TYPE,
        sendInput?: OTPSendInput
    ) {
        return await this.createAndSend(email, type, null, sendInput);
    }

    async verify(
        email: string,
        otp: string,
        type: OTPType = DEFAULT_OTP_TYPE
    ): Promise<{ success: boolean; message: string }> {
        try {
            const isValid = await this.storage.verify(email, type, otp);

            if (isValid) {
                return {
                    success: true,
                    message: 'OTP xác thực thành công',
                };
            }

            return {
                success: false,
                message: 'Mã OTP không chính xác hoặc đã hết hạn',
            };
        } catch (error) {
            console.error('Failed to verify OTP:', {
                email,
                type,
                error,
            });

            return {
                success: false,
                message: 'Xác thực OTP thất bại. Vui lòng thử lại sau',
            };
        }
    }

    async delete(
        email: string,
        type: OTPType = DEFAULT_OTP_TYPE
    ): Promise<void> {
        await this.storage.delete(email, type);
    }
}

export class OTPServiceFactory {
    static createEmailNumericOTPService(
        config?: IOTPServiceConfig
    ): OTPService {
        return new OTPService(
            new NumericOTPGenerator(),
            new BCryptOTPHasher(),
            new EmailOTPSender(config?.emailSender),
            new PrismaOTPStorage(),
            config
        );
    }

    static createEmailAlphanumericOTPService(
        config?: IOTPServiceConfig
    ): OTPService {
        return new OTPService(
            new AlphanumericOTPGenerator(),
            new BCryptOTPHasher(),
            new EmailOTPSender(config?.emailSender),
            new PrismaOTPStorage(),
            config
        );
    }

    static createSMSNumericOTPService(config?: IOTPServiceConfig): OTPService {
        return new OTPService(
            new NumericOTPGenerator(),
            new BCryptOTPHasher(),
            new SMSOTPSender(),
            new PrismaOTPStorage(),
            config
        );
    }
}

const otpService = OTPServiceFactory.createEmailNumericOTPService({
    otpLength: 6,
    expiresInSeconds: 300, // 5 phút
    resendCooldownSeconds: 60, // 1 phút
});

export default otpService;
