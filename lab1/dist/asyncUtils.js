"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.delay = delay;
exports.fetchUserProfiles = fetchUserProfiles;
exports.retryOperation = retryOperation;
exports.processInBatches = processInBatches;
exports.raceWithTimeout = raceWithTimeout;
function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
async function fetchUserProfiles(userIds) {
    if (userIds.length === 0)
        return [];
    const promises = userIds.map(async (id) => {
        const randomDelay = Math.floor(Math.random() * 101) + 50; // 50-150 мс
        await delay(randomDelay);
        return {
            id,
            name: `User ${id}`,
            email: `user${id}@example.com`,
        };
    });
    return Promise.all(promises);
}
async function retryOperation(operation, maxRetries = 3) {
    let lastError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            console.log(`Спроба ${attempt}...`);
            return await operation();
        }
        catch (error) {
            lastError = error;
            if (attempt < maxRetries) {
                await delay(100);
            }
        }
    }
    throw lastError;
}
async function processInBatches(items, batchSize, processor) {
    const results = [];
    const totalBatches = Math.ceil(items.length / batchSize);
    for (let i = 0; i < items.length; i += batchSize) {
        const batch = items.slice(i, i + batchSize);
        const currentBatchNum = Math.floor(i / batchSize) + 1;
        console.log(`Обробка партії ${currentBatchNum}/${totalBatches}...`);
        const batchResult = await processor(batch);
        results.push(...batchResult);
    }
    return results;
}
async function raceWithTimeout(promise, timeoutMs) {
    const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => {
            reject(new Error(`Operation timed out after ${timeoutMs}ms`));
        }, timeoutMs);
    });
    return Promise.race([promise, timeoutPromise]);
}
