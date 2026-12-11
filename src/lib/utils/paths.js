import { resolve } from '$app/paths';

/**
 * Builds an app link that respects the configured base path.
 * @param {string} path e.g. "/learn/calculus/limits"
 */
export function href(path) {
	return resolve(/** @type {any} */ (path.replace(/^\//, '')));
}

/** @param {string} lessonPath "<module>/<slug>" */
export const lessonHref = (lessonPath) => href(`/learn/${lessonPath}`);

/** @param {string} moduleId */
export const moduleHref = (moduleId) => href(`/learn/${moduleId}`);
