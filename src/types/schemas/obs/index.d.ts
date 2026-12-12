/* eslint-disable */
// @ts-ignore
export * from './login';
// @ts-ignore
export * from './namespaces';
// @ts-ignore
export * from './previewScene';
// @ts-ignore
export * from './programScene';
// @ts-ignore
export * from './sceneList';
// @ts-ignore
export * from './status';

export type Replicants = {
    "login": import("./login").Login,
    "namespaces": import("./namespaces").Namespaces,
    "previewScene": import("./previewScene").PreviewScene,
    "programScene": import("./programScene").ProgramScene,
    "sceneList": import("./sceneList").SceneList,
    "status": import("./status").Status
}
