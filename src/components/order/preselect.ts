/** Carries "Order this flavor" from the flavor panel to the form, even if the form loads later. */
import { writable } from 'svelte/store';

export const preselectedFlavor = writable<string>('');
