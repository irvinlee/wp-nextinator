<?php
/**
 * What every exporter can do.
 *
 * @package Nextinator
 */

/**
 * Exports one kind of item in batches, so that a large site needs many short steps instead of one long one.
 */
interface Nextinator_Exporter {

	/**
	 * Adds the next items to the package, in the order of their IDs.
	 *
	 * @param int $after The ID to continue after. 0 at the start.
	 * @param int $limit The most items to export.
	 * @return int|null The last ID of this batch, or null if nothing was left.
	 */
	public function export_batch( int $after, int $limit ): ?int;

	/**
	 * How many items WordPress has, to compare with the package.
	 *
	 * @return array<string, int> By name in the manifest, such as `tags` or `posts.draft`.
	 */
	public function count_in_wordpress(): array;
}
