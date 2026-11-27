
import type NodeCG from '@nodecg/types';
import { storeNodeCG } from './common/utils';

export default async function (nodecg: NodeCG.ServerAPI) {
    storeNodeCG(nodecg);
    require("./common/exit-hooks");

    await import("./tiltify/extension/index.extension");
    await import("./countdown/extension/index.extension");
    await import("./dev/extension/index.extension");
    await import("./discord/extension/index.extension");
    await import("./donos/extension/index.extension");
    await import("./loupedeck/extension/index.extension");
    await import("./mixer/extension/index.extension");
    await import("./music/extension/index.extension");
    await import("./obs/extension/index.extension");
    await import("./people/extension/index.extension");
    await import("./ticker/extension/index.extension");
    await import("./wasd/extension/index.extension");
    await import("./external/extension/index.extension");
    await import("./livesplit/extension/index.extension");
};

// process.on("beforeExit", () => {
//     console.log("Before Exit");
// });

// process.on("exit", () => {
//     console.log("Exit");
// });

// process.on("uncaughtException", () => {
//     console.log("Uncaught Exception");
//     // process.exit(0);
// });

// function signalHandler() {
//     console.log("SIG");
//     process.exit();
// }

// // Make sure to exit on interrupt
// process.on('SIGINT', signalHandler)
// process.on('SIGTERM', signalHandler)
// process.on('SIGQUIT', signalHandler)


