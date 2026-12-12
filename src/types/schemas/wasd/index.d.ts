/* eslint-disable */
// @ts-ignore
export * from './config';
// @ts-ignore
export * from './customBreakText';
// @ts-ignore
export * from './sceneData';
// @ts-ignore
export * from './streamState';

export type Replicants = {
    "config": import("./config").Config,
    "customBreakText": import("./customBreakText").CustomBreakText,
    "sceneData": import("./sceneData").SceneData,
    "streamState": import("./streamState").StreamState
}
