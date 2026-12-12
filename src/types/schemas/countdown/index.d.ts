/* eslint-disable */
// @ts-ignore
export * from './countdown';
// @ts-ignore
export * from './countdownText';

export type Replicants = {
    "countdown": import("./countdown").Countdown,
    "countdownText": import("./countdownText").CountdownText
}
