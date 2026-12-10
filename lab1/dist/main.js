"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const asyncUtils_1 = require("./asyncUtils");
async function main() {
    console.log('Тест 1: Паралельне завантаження');
    console.time('fetchUserProfiles');
    const profiles = await (0, asyncUtils_1.fetchUserProfiles)(['1', '2', '3', '4', '5']);
    console.timeEnd('fetchUserProfiles');
    console.log(`Завантажено ${profiles.length} профілів`);
    console.log('\nТест 2: Retry механізм');
    let attempt = 0;
    const result = await (0, asyncUtils_1.retryOperation)(async () => {
        attempt++;
        if (attempt < 2)
            throw new Error('Помилка');
        return 'Успіх!';
    }, 3);
    console.log(result);
    console.log('\nТест 3: Batch обробка');
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const processed = await (0, asyncUtils_1.processInBatches)(items, 3, async (batch) => {
        await (0, asyncUtils_1.delay)(50);
        return batch.map((n) => n * 2);
    });
    console.log('Оброблено:', processed);
    console.log('\nТест 4: Timeout');
    try {
        await (0, asyncUtils_1.raceWithTimeout)((0, asyncUtils_1.delay)(200), 100);
    }
    catch (err) {
        if (err instanceof Error) {
            console.error('Timeout:', err.message);
        }
    }
}
main().catch(console.error);
