import { BundleReplicant } from '@/common/replicants';

export const bank = BundleReplicant("bank", "ticker");
export const pools = BundleReplicant("pools", "ticker");
export const queue = BundleReplicant("queue", "ticker");
export const current = BundleReplicant("current", "ticker");