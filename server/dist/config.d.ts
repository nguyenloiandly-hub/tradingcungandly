import { z } from 'zod';
declare const envSchema: z.ZodObject<{
    PORT: z.ZodDefault<z.ZodNumber>;
    HOST: z.ZodDefault<z.ZodString>;
    CORS_ORIGIN: z.ZodDefault<z.ZodString>;
    NODE_ENV: z.ZodDefault<z.ZodEnum<["development", "production", "test"]>>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<["fatal", "error", "warn", "info", "debug", "trace"]>>;
    MARKETAUX_API_KEY: z.ZodOptional<z.ZodString>;
    GNEWS_API_KEY: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    PORT: number;
    HOST: string;
    CORS_ORIGIN: string;
    NODE_ENV: "development" | "production" | "test";
    LOG_LEVEL: "fatal" | "error" | "warn" | "info" | "debug" | "trace";
    MARKETAUX_API_KEY?: string | undefined;
    GNEWS_API_KEY?: string | undefined;
}, {
    PORT?: number | undefined;
    HOST?: string | undefined;
    CORS_ORIGIN?: string | undefined;
    NODE_ENV?: "development" | "production" | "test" | undefined;
    LOG_LEVEL?: "fatal" | "error" | "warn" | "info" | "debug" | "trace" | undefined;
    MARKETAUX_API_KEY?: string | undefined;
    GNEWS_API_KEY?: string | undefined;
}>;
export type Env = z.infer<typeof envSchema>;
export declare function loadConfig(): Env;
export {};
