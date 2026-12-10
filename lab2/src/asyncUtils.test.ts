import {
  fetchUserProfiles,
  retryOperation,
  processInBatches,
  raceWithTimeout,
} from './asyncUtils';

describe('fetchUserProfiles', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('повертає порожній масив для порожнього входу', async () => {
    const res = await fetchUserProfiles([]);
    expect(res).toEqual([]);
    expect(res).toHaveLength(0);
  });

  it('повертає профілі для переданих id', async () => {
    const promise = fetchUserProfiles(['1', '2']);
    await jest.advanceTimersByTimeAsync(200);
    const res = await promise;

    expect(res).toHaveLength(2);
    expect(res[0]).toEqual({
      id: '1',
      name: 'User 1',
      email: 'user1@example.com',
    });
  });

  it('коректно працює з одним користувачем', async () => {
    const promise = fetchUserProfiles(['5']);
    await jest.advanceTimersByTimeAsync(200);
    const res = await promise;

    expect(res[0].id).toBe('5');
  });
});

describe('retryOperation', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('повертає результат з першої спроби без помилок', async () => {
    const op = jest.fn(async () => 'ok');
    const res = await retryOperation(op);

    expect(res).toBe('ok');
    expect(op).toHaveBeenCalledTimes(1);
  });

  it('повторює спробу після помилки і успішно завершується', async () => {
    let count = 0;
    const op = jest.fn(async () => {
      count++;
      if (count === 1) throw new Error('fail');
      return 42;
    });

    const promise = retryOperation(op, 3);
    await jest.advanceTimersByTimeAsync(200);

    await expect(promise).resolves.toBe(42);
    expect(op).toHaveBeenCalledTimes(2);
  });

  it('кидає останню помилку, якщо всі спроби невдалі', async () => {
    const op = jest.fn(async () => {
      throw new Error('always fail');
    });

    const promise = retryOperation(op, 2);
    const assertion = expect(promise).rejects.toThrow('always fail');
    await jest.advanceTimersByTimeAsync(200);

    await assertion;
    expect(op).toHaveBeenCalledTimes(2);
  });
});

describe('processInBatches', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('обробляє масив партіями послідовно', async () => {
    const processor = jest.fn(async (batch: number[]) => batch.map((x) => x * 2));
    const res = await processInBatches<number, number>([1, 2, 3, 4, 5], 2, processor);

    expect(res).toEqual([2, 4, 6, 8, 10]);
    expect(processor).toHaveBeenCalledTimes(3);
  });

  it('працює з порожнім масивом', async () => {
    const processor = jest.fn(async (batch: number[]) => batch);
    const res = await processInBatches([], 3, processor);

    expect(res).toEqual([]);
    expect(processor).toHaveBeenCalledTimes(0);
  });

  it('логує прогрес для кожної партії', async () => {
    await processInBatches([1, 2], 1, async (b) => b.map((n) => `${n}`));
    expect(console.log).toHaveBeenCalledTimes(2);
  });
});

describe('raceWithTimeout', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('повертає результат, якщо проміс встиг до таймауту', async () => {
    const fast = new Promise<string>((resolve) => {
      setTimeout(() => resolve('fast done'), 50);
    });

    const promise = raceWithTimeout(fast, 100);
    await jest.advanceTimersByTimeAsync(50);

    await expect(promise).resolves.toBe('fast done');
  });

  it('кидає помилку таймауту, якщо операція занадто довга', async () => {
    const slow = new Promise<string>((resolve) => {
      setTimeout(() => resolve('too late'), 200);
    });

    const promise = raceWithTimeout(slow, 100);
    const assertion = expect(promise).rejects.toThrow('Operation timed out after 100ms');
    await jest.advanceTimersByTimeAsync(100);

    await assertion;
  });
});