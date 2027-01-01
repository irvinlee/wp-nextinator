<?php
/**
 * Exports authors.
 *
 * @package Nextinator
 */

/**
 * Exports the people who wrote a post or page. Other users, emails and login names are never exported.
 */
final class Nextinator_Author_Exporter implements Nextinator_Exporter {

	/**
	 * Where the authors go.
	 *
	 * @var Nextinator_Package
	 */
	private $package;

	/**
	 * Sets where the authors go.
	 *
	 * @param Nextinator_Package $package Where the authors go.
	 */
	public function __construct( Nextinator_Package $package ) {
		$this->package = $package;
	}

	/**
	 * Adds the next authors to the package, in the order of their IDs.
	 *
	 * @param int $after The ID to continue after. 0 at the start.
	 * @param int $limit The most authors to export.
	 * @return int|null The last ID of this batch, or null if nothing was left.
	 */
	public function export_batch( int $after, int $limit ): ?int {
		global $wpdb;

		$ids = $wpdb->get_col( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare(
				"SELECT ID FROM $wpdb->users
				WHERE ID > %d AND ID IN (
					SELECT post_author FROM $wpdb->posts
					WHERE post_type IN ( 'post', 'page' ) AND post_status IN ( 'publish', 'future', 'draft', 'pending', 'private' )
				)
				ORDER BY ID LIMIT %d",
				$after,
				$limit
			)
		);
		if ( ! $ids ) {
			return null;
		}

		$ids = array_map( 'intval', $ids );
		cache_users( $ids );
		foreach ( $ids as $id ) {
			$user = get_userdata( $id );
			if ( $user ) {
				$this->package->add_item(
					'author',
					array(
						'id'   => $id,
						'name' => html_entity_decode( $user->display_name, ENT_QUOTES | ENT_HTML5, 'UTF-8' ),
						'bio'  => (string) get_user_meta( $id, 'description', true ),
					)
				);
			}
		}
		return end( $ids );
	}

	/**
	 * How many people wrote a post or page.
	 *
	 * @return array<string, int>
	 */
	public function count_in_wordpress(): array {
		global $wpdb;

		$total = $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			"SELECT COUNT(*) FROM $wpdb->users
			WHERE ID IN (
				SELECT post_author FROM $wpdb->posts
				WHERE post_type IN ( 'post', 'page' ) AND post_status IN ( 'publish', 'future', 'draft', 'pending', 'private' )
			)"
		);
		return array( 'authors' => (int) $total );
	}
}
