/**
 * Simple in-memory rate limiter for client-side protection
 * Prevents spamming actions like login/signup from the same session
 */
class RateLimiter {
    private attempts: Map<string, { count: number; lastAttempt: number }>;
    private maxAttempts: number;
    private windowMs: number;

    constructor(maxAttempts: number = 5, windowMs: number = 60000) {
        this.attempts = new Map();
        this.maxAttempts = maxAttempts;
        this.windowMs = windowMs;
    }

    /**
     * Check if action is allowed
     * @param key Unique key for the action (e.g. 'login', 'signup')
     */
    check(key: string): { allowed: boolean; waitTime?: number } {
        const now = Date.now();
        const record = this.attempts.get(key);

        if (!record) {
            this.attempts.set(key, { count: 1, lastAttempt: now });
            return { allowed: true };
        }

        if (now - record.lastAttempt > this.windowMs) {
            // Reset if window has passed
            this.attempts.set(key, { count: 1, lastAttempt: now });
            return { allowed: true };
        }

        if (record.count >= this.maxAttempts) {
            const waitTime = Math.ceil((this.windowMs - (now - record.lastAttempt)) / 1000);
            return { allowed: false, waitTime };
        }

        record.count++;
        record.lastAttempt = now;
        return { allowed: true };
    }

    /**
     * Reset limits for a key (e.g. on successful login)
     */
    reset(key: string) {
        this.attempts.delete(key);
    }
}

export const authRateLimiter = new RateLimiter(5, 60000); // 5 attempts per minute
export default RateLimiter;
