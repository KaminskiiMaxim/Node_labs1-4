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
    const randomDelay = Math.floor(Math.random() * 101) + 50;
    await delay(randomDelay);
    return {
      id,
      name: `User ${id}`,
      email: `user${id}@example.com`,
    };
  });

  return Promise.all(promises);
}

export async function retryOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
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

export async function processInBatches<T, R>(
  items: T[],
  batchSize: number,
  processor: (batch: T[]) => Promise<R[]>
): Promise<R[]> {
  const results: R[] = [];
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

export async function raceWithTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number
): Promise<T> {
  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Operation timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  return Promise.race([promise, timeoutPromise]);
}