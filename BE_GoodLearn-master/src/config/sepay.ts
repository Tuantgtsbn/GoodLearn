import { SePayPgClient } from 'sepay-pg-node';
import { SEPAY_ENV, SEPAY_MERCHANT_ID, SEPAY_SECRET_KEY } from './constants';

const client = new SePayPgClient({
    env: SEPAY_ENV as 'sandbox' | 'production',
    merchant_id: SEPAY_MERCHANT_ID!,
    secret_key: SEPAY_SECRET_KEY!,
});

export default client;
