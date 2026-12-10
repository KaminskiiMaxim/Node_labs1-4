export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchUserProfiles(userIds: string[]): Promise<UserProfile[]> {
  if (userIds.length === 0) return [];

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

export async function retryOperation(
  operation: () => Promise<unknown>,
  maxRetries: number = 3
): Promise<unknown> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`Спроба ${attempt}...`);
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries) {
        await delay(100);
      }
    }
  }

  throw lastError;
}

export async function processInBatches(
  items: number[],
  batchSize: number,
  processor: (batch: number[]) => Promise<number[]>
): Promise<number[]> {
  const results: number[] = [];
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

export async function raceWithTimeout(
  promise: Promise<unknown>,
  timeoutMs: number
): Promise<unknown> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Operation timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]);
}