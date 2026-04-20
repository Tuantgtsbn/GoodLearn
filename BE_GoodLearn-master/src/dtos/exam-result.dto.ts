import { z } from 'zod';

export const GetAttemptResultParamsDto = z.object({
    attemptId: z.string().uuid('attemptId không hợp lệ'),
});

export type GetAttemptResultParamsDataDto = z.infer<
    typeof GetAttemptResultParamsDto
>;
