import NodeCG from 'nodecg/types';
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';

import { AllReps } from './replicant-types';

declare const nodecg: NodeCG.ClientAPI;

export type UseReplicantOptions<T> = {
	defaultValue?: T;
	bundle?: string;
	persistent?: boolean;
};

/**
 * Subscribe to a replicant, returns tuple of the replicant value and `setValue` function.
 * The component using this function gets re-rendered when the value is updated.
 * The `setValue` function can be used to update replicant value.
 * Minorly modified from https://github.com/nodecg/react-hooks
 * 
 * @param replicantName The name of the replicant to use
 * @param initialValue Initial value to pass to `useState` function
 * @param options Options object. Currently supports the optional `namespace` option
 */
export function useReplicant<T extends AllReps[B][R], R extends keyof AllReps[B] & string, B extends keyof AllReps & string>(
	replicantName: R,
    bundle: B,
	{ defaultValue, persistent }: UseReplicantOptions<T> = {},
): [
	T | undefined, 
	(newValue: T | ((oldValue?: T) => void)) => void,
	NodeCG.ClientReplicant<AllReps[B][R]>
] {
	const replicant = useMemo(() => {
		if (typeof bundle === "string") {
			return nodecg.Replicant<T>(replicantName, bundle, {
				defaultValue,
				persistent,
			});
		}
		return nodecg.Replicant<T>(replicantName, { defaultValue, persistent });
	}, [bundle, defaultValue, persistent, replicantName]);

	const [value, setValue] = useState(replicant.value);
	const [, forceUpdate] = useReducer((x: boolean) => !x, false);

	useEffect(() => {
		const changeHandler = (newValue: T | undefined): void => {
			setValue((oldValue) => {
				if (newValue === oldValue) {
					// return newValue;
					forceUpdate();
				}
				// return clone(newValue);
				return newValue;
			});
		};
		replicant.on("change", changeHandler);
		return () => {
			replicant.removeListener("change", changeHandler);
		};
	}, [replicant]);

	const updateValue = useCallback(
		(newValue: T | ((oldValue?: T) => void)) => {
			if (typeof newValue === "function") {
				// eslint-disable-next-line @typescript-eslint/no-unsafe-call
				(newValue as any)(replicant.value);
			} else {
				replicant.value = newValue;
			}
		},
		[replicant],
	);

	return [value, updateValue, replicant] as const;
};
