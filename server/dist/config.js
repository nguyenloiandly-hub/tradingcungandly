import { z } from 'zod';
const envSchema = z.object({
    PORT: z.coerce.number().default(3001),
    HOST: z.string().default('0.0.0.0'),
    CORS_ORIGIN: z.string().default('http://localhost:8080'),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
    MARKETAUX_API_KEY: z.string().optional(),
    GNEWS_API_KEY: z.string().optional(),
});
export function loadConfig() {
    const result = envSchema.safeParse(process.env);
    if (!result.success) {
        console.error('Invalid environment variables:', result.error.format());
        process.exit(1);
    }
    return result.data;
}
//# sourceMappingURL=config.js.map