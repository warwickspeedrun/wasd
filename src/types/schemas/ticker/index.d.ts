/* eslint-disable */
// @ts-ignore
export * from './bank';
// @ts-ignore
export * from './current';
// @ts-ignore
export * from './pools';
// @ts-ignore
export * from './queue';

export type Replicants = {
    "bank": import("./bank").Bank,
    "current": import("./current").Current,
    "pools": import("./pools").Pools,
    "queue": import("./queue").Queue
}
