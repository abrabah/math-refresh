/**
 * The learner's own Anthropic API key, for the optional "Explain my mistake" button.
 *
 * Stored only in this browser's localStorage, under its own key (not in the progress data,
 * so it is never exported or synced). It is sent only to api.anthropic.com (see ai/explain.js)
 * and never logged.
 */
import { browser } from '$app/env';

const STORAGE_KEY = 'math-refresh:anthropic-api-key';

/** The saved key, read once when this module loads in the browser. */
function read() {
	try {
		return localStorage.getItem(STORAGE_KEY) ?? '';
	} catch {
		return ''; // storage blocked
	}
}

class ApiKey {
	// Empty during server rendering: pages that show it should wait until mounted.
	#value = $state(browser ? read() : '');

	/** The saved key, or ''. */
	get value() {
		return this.#value;
	}

	get saved() {
		return this.value !== '';
	}

	/** @param {string} key */
	save(key) {
		this.#value = key.trim();
		localStorage.setItem(STORAGE_KEY, this.#value);
	}

	clear() {
		this.#value = '';
		localStorage.removeItem(STORAGE_KEY);
	}
}

export const apiKey = new ApiKey();
