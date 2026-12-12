import { BundleReplicant } from '@/common/utils';
import { Bank, Current, Pools, Queue } from '@/types/schemas';

export const bank = BundleReplicant("bank", "ticker");
export const pools = BundleReplicant("pools", "ticker");
export const queue = BundleReplicant("queue", "ticker");
export const current = BundleReplicant("current", "ticker");