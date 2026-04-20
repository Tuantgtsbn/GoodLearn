import { Resend } from 'resend';
import { RESEND_API_KEY, RESEND_FROM_EMAIL } from '@src/config/constants';
import { CustomError, ErrorType } from '@src/core/Error';

class MailService {
    private resend: Resend;

    constructor() {
        if (!RESEND_API_KEY) {
            throw new CustomError(
                ErrorType.INTERNAL_ERROR,
                'Resend API key chưa được cấu hình'
            );
        }
        this.resend = new Resend(RESEND_API_KEY);
    }

    /**
     * Get Resend client để có thể sử dụng trong các service khác
     */
    getResendClient(): Resend {
        return this.resend;
    }

    /**
     * Get default from email
     */
    getFromEmail(): string {
        return RESEND_FROM_EMAIL || 'onboarding@resend.dev';
    }
}

const mailService = new MailService();
export default mailService;
