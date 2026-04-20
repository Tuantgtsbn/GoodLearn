import { CustomError, ErrorType } from '@src/core/Error';
import { QueryBuilder } from '@src/helpers/queryBuilder';
import { GetPaymentsQueryDto } from '@src/dtos/payment.dto';
import { PaginationQuery } from '@src/types/common/api.types';

export class PaymentService {
    /**
     * Get payments list with pagination, filtering, and sorting
     * @param userId - User ID to filter payments
     * @param query - Pagination and filter query parameters
     * @returns Paginated list of payments
     */
    async getPaymentsList(userId: string, query: GetPaymentsQueryDto) {
        try {
            const queryBuilder = new QueryBuilder('orderPackage');

            // Build where clause for filtering
            const whereClause: any = {
                userId: userId,
            };

            // Add payment status filter if provided
            if (query.paymentStatus) {
                whereClause.paymentStatus = query.paymentStatus;
            }

            if (query.search) {
                whereClause.OR = [
                    { code: { contains: query.search, mode: 'insensitive' } },
                ];
            }

            // Prepare pagination query with sorting
            const paginationQuery: Partial<PaginationQuery> = {
                page: query.page,
                limit: query.limit,
                sortBy: query.sortBy || 'createdAt',
                sortOrder: query.sortOrder || 'desc',
            };

            // Use QueryBuilder's findManyWithPagination method
            const result = await queryBuilder.findManyWithPagination(
                {
                    where: whereClause,
                    include: {
                        package: true,
                        transactions: {
                            orderBy: {
                                transactionDate: 'desc',
                            },
                        },
                    },
                },
                paginationQuery
            );

            return result;
        } catch (error) {
            if (error instanceof CustomError) {
                throw error;
            }
            throw new CustomError(
                ErrorType.INTERNAL_ERROR,
                'Failed to get payments list'
            );
        }
    }
}

export const paymentService = new PaymentService();
