<?php
/**
 * Exports categories and tags.
 *
 * @package Nextinator
 */

/**
 * Exports every category or every tag, also the ones without posts.
 */
final class Nextinator_Term_Exporter implements Nextinator_Exporter {

	private const COUNTS = array(
		'category' => 'categories',
		'post_tag' => 'tags',
	);

	/**
	 * Either `category` or `post_tag`.
	 *
	 * @var string
	 */
	private $taxonomy;

	/**
	 * Where the items go.
	 *
	 * @var Nextinator_Package
	 */
	private $package;

	/**
	 * Sets what to export.
	 *
	 * @param string             $taxonomy Either `category` or `post_tag`.
	 * @param Nextinator_Package $package  Where the items go.
	 */
	public function __construct( string $taxonomy, Nextinator_Package $package ) {
		$this->taxonomy = $taxonomy;
		$this->package  = $package;
	}

	/**
	 * Adds the next items to the package, in the order of their IDs.
	 *
	 * @param int $after The ID to continue after. 0 at the start.
	 * @param int $limit The most items to export.
	 * @return int|null The last ID of this batch, or null if nothing was left.
	 */
	public function export_batch( int $after, int $limit ): ?int {
		global $wpdb;

		// Not get_terms(), which can't continue after an ID.
		$ids = $wpdb->get_col( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare(
				"SELECT term_id FROM $wpdb->term_taxonomy WHERE taxonomy = %s AND term_id > %d ORDER BY term_id LIMIT %d",
				$this->taxonomy,
				$after,
				$limit
			)
		);
		if ( ! $ids ) {
			return null;
		}

		$ids = array_map( 'intval', $ids );
		_prime_term_caches( $ids, false );
		foreach ( $ids as $id ) {
			$term = get_term( $id, $this->taxonomy );
			if ( $term instanceof WP_Term ) {
				$this->add( $term );
			}
		}
		return end( $ids );
	}

	/**
	 * How many there are in WordPress.
	 *
	 * @return array<string, int>
	 */
	public function count_in_wordpress(): array {
		global $wpdb;

		$total = $wpdb->get_var( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare( "SELECT COUNT(*) FROM $wpdb->term_taxonomy WHERE taxonomy = %s", $this->taxonomy )
		);
		return array( self::COUNTS[ $this->taxonomy ] => (int) $total );
	}

	/**
	 * Adds one category or tag.
	 *
	 * @param WP_Term $term The category or tag.
	 */
	private function add( WP_Term $term ): void {
		$data = array(
			'id'          => $term->term_id,
			'name'        => html_entity_decode( $term->name, ENT_QUOTES | ENT_HTML5, 'UTF-8' ),
			'slug'        => $term->slug,
			'description' => $term->description,
		);
		if ( 'post_tag' === $this->taxonomy ) {
			$this->package->add_item( 'tag', $data );
			return;
		}

		$parent = $term->parent ? get_term( $term->parent, 'category' ) : null;
		if ( $term->parent && ! $parent instanceof WP_Term ) {
			$this->package->add_problem(
				'missing-item',
				"The parent of the category \"{$data['name']}\" no longer exists.",
				array(
					array(
						'kind' => 'category',
						'id'   => $term->term_id,
					),
				)
			);
		}
		$data['parent'] = $parent instanceof WP_Term ? $parent->term_id : null;
		$this->package->add_item( 'category', $data );
	}
}
