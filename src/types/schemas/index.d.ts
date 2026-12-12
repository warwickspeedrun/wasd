// @ts-ignore
export * from './countdown';
// @ts-ignore
export * from './dev';
// @ts-ignore
export * from './discord';
// @ts-ignore
export * from './donos';
// @ts-ignore
export * from './external';
// @ts-ignore
export * from './livesplit';
// @ts-ignore
export * from './loupedeck';
// @ts-ignore
export * from './mixer';
// @ts-ignore
export * from './music';
// @ts-ignore
export * from './obs';
// @ts-ignore
export * from './people';
// @ts-ignore
export * from './ticker';
// @ts-ignore
export * from './tiltify';
// @ts-ignore
export * from './tiltify-webhook';
// @ts-ignore
export * from './wasd';
// @ts-ignore
export * from './configschema';

export type Replicants = {
    "countdown": import("./countdown").Replicants;
    "dev": import("./dev").Replicants;
    "discord": import("./discord").Replicants;
    "donos": import("./donos").Replicants;
    "external": import("./external").Replicants;
    "livesplit": import("./livesplit").Replicants;
    "loupedeck": import("./loupedeck").Replicants;
    "mixer": import("./mixer").Replicants;
    "music": import("./music").Replicants;
    "obs": import("./obs").Replicants;
    "people": import("./people").Replicants;
    "ticker": import("./ticker").Replicants;
    "tiltify": import("./tiltify").Replicants;
    "tiltify-webhook": import("./tiltify-webhook").Replicants;
    "wasd": import("./wasd").Replicants;
}
