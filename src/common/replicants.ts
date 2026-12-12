import fs from 'fs';
import path from 'path';

import { AllReps } from './replicant-types';
import { ncg } from './utils';

import type NodeCG from 'nodecg/types';
export function BundleReplicant<
    T extends AllReps[B][R], R extends keyof AllReps[B] & string, B extends keyof AllReps & string
>(name: R, bundle: B, args: NodeCG.Replicant.OptionsNoDefault = {}) {
    const path = args["schemaPath"] ? args["schemaPath"] : buildSchemaPath(bundle, name);
    if (!fs.existsSync(path)) ncg.log.error(`Cannot find schema ${path} for replicant ${bundle}/${name}`);
    return ncg.Replicant<T>(name, bundle, { "schemaPath": path, ...args }) as unknown as NodeCG.ServerReplicantWithSchemaDefault<T>;
}

export function buildSchemaPath(parent: string, schemaName: string) {
    // const p = path.resolve(process.cwd(), 'bundles', 'wasd', 'src', parent, 'schemas', `${encodeURIComponent(schemaName)}.json`);
    const p = path.resolve(process.cwd(), 'src', parent, 'schemas', `${encodeURIComponent(schemaName)}.json`);
    return p;
}
