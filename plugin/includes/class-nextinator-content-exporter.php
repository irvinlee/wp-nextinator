<?php
/**
 * Exports posts and pages.
 *
 * @package Nextinator
 */

/**
 * Exports posts or pages with every status except the trash.
 */
final class Nextinator_Content_Exporter implements Nextinator_Exporter {

	public const STATUSES = array( 'publish', 'future', 'draft', 'pending', 'private' );

	/**
	 * Either `post` or `page`.
	 *
	 * @var string
	 */
	private $type;

	/**
	 * Where the items go.
	 *
	 * @var Nextinator_Package
	 */
	private $package;

	/**
	 * Sets what to export.
	 *
	 * @param string             $type    Either `post` or `page`.
	 * @param Nextinator_Package $package Where the items go.
	 */
	public function __construct( string $type, Nextinator_Package $package ) {
		$this->type    = $type;
		$this->package = $package;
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

		// Not WP_Query, because other plugins can hide items from it.
		$ids = $wpdb->get_col( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare(
				"SELECT ID FROM $wpdb->posts
				WHERE post_type = %s AND post_status IN ( 'publish', 'future', 'draft', 'pending', 'private' ) AND ID > %d
				ORDER BY ID LIMIT %d",
				$this->type,
				$after,
				$limit
			)
		);
		if ( ! $ids ) {
			return null;
		}

		$ids = array_map( 'intval', $ids );
		_prime_post_caches( $ids );
		$posts = array_filter( array_map( 'get_post', $ids ) );
		cache_users( wp_list_pluck( $posts, 'post_author' ) );

		foreach ( $posts as $post ) {
			$this->package->add_item( $this->type, $this->describe( $post ) );
		}
		return end( $ids );
	}

	/**
	 * How many items WordPress has with each status.
	 *
	 * @return array<string, int>
	 */
	public function count_in_wordpress(): array {
		global $wpdb;

		$rows   = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			$wpdb->prepare( "SELECT post_status, COUNT(*) AS total FROM $wpdb->posts WHERE post_type = %s GROUP BY post_status", $this->type )
		);
		$counts = array();
		foreach ( $rows as $row ) {
			if ( in_array( $row->post_status, self::STATUSES, true ) ) {
				$counts[ "{$this->type}s.$row->post_status" ] = (int) $row->total;
			}
		}
		return $counts;
	}

	/**
	 * The fields of one item.
	 *
	 * @param WP_Post $post The post or page.
	 * @return array<string, mixed>
	 */
	private function describe( WP_Post $post ): array {
		$template = get_page_template_slug( $post );
		$data     = array(
			'id'                  => $post->ID,
			'status'              => $post->post_status,
			'isPasswordProtected' => '' !== $post->post_password,
			'title'               => $post->post_title,
			'slug'                => $post->post_name,
			'publishedAt'         => $this->get_publish_time( $post ),
			'modifiedAt'          => Nextinator_Time::from_mysql( $post->post_modified_gmt ) ?? Nextinator_Time::from_mysql( get_gmt_from_date( $post->post_modified ) ),
			'author'              => $this->get_author( $post ),
			'excerpt'             => $post->post_excerpt,
			'featuredImage'       => $this->get_featured_image( $post ),
			'template'            => $template ? $template : null,
			'commentCount'        => (int) $post->comment_count,
			'pageCount'           => ( new WP_Query() )->generate_postdata( $post )['numpages'],
			'content'             => $post->post_content,
		);

		if ( 'page' === $this->type ) {
			return $data + array(
				'parent' => $this->get_parent( $post ),
				'order'  => $post->menu_order,
			);
		}
		return $data + array(
			'categories' => $this->get_term_ids( $post, 'category' ),
			'tags'       => $this->get_term_ids( $post, 'post_tag' ),
			'isSticky'   => is_sticky( $post->ID ),
		);
	}

	/**
	 * When the item was or will be published.
	 *
	 * @param WP_Post $post The post or page.
	 * @return string|null Null if nobody has chosen a date yet.
	 */
	private function get_publish_time( WP_Post $post ): ?string {
		$time = Nextinator_Time::from_mysql( $post->post_date_gmt );
		if ( null === $time && ! in_array( $post->post_status, array( 'draft', 'pending' ), true ) ) {
			return Nextinator_Time::from_mysql( get_gmt_from_date( $post->post_date ) );
		}
		return $time;
	}

	/**
	 * The ID of the author.
	 *
	 * @param WP_Post $post The post or page.
	 * @return int|null Null if there is none.
	 */
	private function get_author( WP_Post $post ): ?int {
		$id = (int) $post->post_author;
		return $this->check_reference( $post, 'author', $id, (bool) get_userdata( $id ) );
	}

	/**
	 * The ID of the featured image.
	 *
	 * @param WP_Post $post The post or page.
	 * @return int|null Null if there is none.
	 */
	private function get_featured_image( WP_Post $post ): ?int {
		$id    = (int) get_post_meta( $post->ID, '_thumbnail_id', true );
		$image = $id > 0 ? get_post( $id ) : null;
		return $this->check_reference( $post, 'featured image', $id, $image && 'attachment' === $image->post_type && 'trash' !== $image->post_status );
	}

	/**
	 * The ID of the parent page.
	 *
	 * @param WP_Post $post The page.
	 * @return int|null Null if there is none.
	 */
	private function get_parent( WP_Post $post ): ?int {
		$parent = $post->post_parent ? get_post( $post->post_parent ) : null;
		return $this->check_reference( $post, 'parent page', $post->post_parent, $parent && 'page' === $parent->post_type && in_array( $parent->post_status, self::STATUSES, true ) );
	}

	/**
	 * Reports a reference to something that is gone.
	 *
	 * @param WP_Post $post   The post or page.
	 * @param string  $name   What it refers to.
	 * @param int     $id     The ID it refers to. 0 if there is none.
	 * @param bool    $exists Whether that still exists.
	 * @return int|null The ID, or null if it can't be used.
	 */
	private function check_reference( WP_Post $post, string $name, int $id, bool $exists ): ?int {
		if ( $exists ) {
			return $id;
		}
		if ( $id > 0 ) {
			$this->package->add_problem(
				'missing-item',
				"The $name of \"$post->post_title\" no longer exists.",
				array(
					array(
						'kind' => $this->type,
						'id'   => $post->ID,
					),
				)
			);
		}
		return null;
	}

	/**
	 * The IDs of the item's categories or tags.
	 *
	 * @param WP_Post $post     The post.
	 * @param string  $taxonomy The taxonomy.
	 * @return int[]
	 */
	private function get_term_ids( WP_Post $post, string $taxonomy ): array {
		$terms = get_the_terms( $post, $taxonomy );
		if ( ! is_array( $terms ) ) {
			return array();
		}
		$ids = wp_list_pluck( $terms, 'term_id' );
		sort( $ids );
		return $ids;
	}
}
