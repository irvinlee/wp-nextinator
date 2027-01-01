<?php
/**
 * Runs an export.
 *
 * @package Nextinator
 */

/**
 * Exports the whole site into one package.
 */
final class Nextinator_Export {

	private const FORMAT_VERSION = 1;

	private const PAGE_BUILDERS = array( 'elementor', 'elementor-pro', 'js_composer', 'divi-builder', 'beaver-builder-lite-version', 'bb-plugin', 'siteorigin-panels', 'brizy', 'oxygen', 'fusion-builder' );

	private const SEO_PLUGIN = 'wordpress-seo';

	/**
	 * Types of other plugins that the package has a place for. WordPress's own types are left out by their own flag.
	 */
	private const KNOWN_TYPES = array( 'elementor_library', 'elementor_component', 'e_global_class' );

	/**
	 * Taxonomies that only sort those types.
	 */
	private const KNOWN_TAXONOMIES = array( 'elementor_library_type', 'elementor_library_category' );

	/**
	 * Exports everything.
	 *
	 * @param string $folder     An empty folder that visitors can't open.
	 * @param int    $batch_size The most items to load at once.
	 */
	public static function run( string $folder, int $batch_size = 100 ): void {
		$package   = new Nextinator_Package( $folder );
		$exporters = array(
			new Nextinator_Content_Exporter( 'post', $package ),
			new Nextinator_Content_Exporter( 'page', $package ),
			new Nextinator_Term_Exporter( 'category', $package ),
			new Nextinator_Term_Exporter( 'post_tag', $package ),
			new Nextinator_Author_Exporter( $package ),
		);

		$in_wordpress = array();
		foreach ( $exporters as $exporter ) {
			$last = 0;
			while ( null !== $last ) {
				$last = $exporter->export_batch( $last, $batch_size );
			}
			$in_wordpress += $exporter->count_in_wordpress();
		}

		foreach ( Nextinator_Counts::describe_differences( $in_wordpress, $package->get_counts() ) as $message ) {
			$package->add_problem( 'count-mismatch', $message );
		}
		self::report_unsupported_content( $package );

		$package->finish(
			array(
				'format'        => 'wp-nextinator',
				'formatVersion' => self::FORMAT_VERSION,
				'exportedAt'    => gmdate( 'Y-m-d\TH:i:s\Z' ),
				'pluginVersion' => NEXTINATOR_VERSION,
				'software'      => self::describe_software(),
			)
		);
	}

	/**
	 * Lists content that the format has no place for, also if the plugin that made it is no longer active.
	 *
	 * @param Nextinator_Package $package The package.
	 */
	private static function report_unsupported_content( Nextinator_Package $package ): void {
		global $wpdb;

		$rows = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			"SELECT post_type, post_status, COUNT(*) AS total FROM $wpdb->posts
			WHERE post_status NOT IN ( 'trash', 'auto-draft', 'inherit' )
			GROUP BY post_type, post_status ORDER BY post_type, post_status"
		);

		$known  = array_merge( get_post_types( array( '_builtin' => true ) ), self::KNOWN_TYPES );
		$totals = array();
		foreach ( $rows as $row ) {
			if ( ! in_array( $row->post_type, $known, true ) ) {
				$label            = "the type \"$row->post_type\"";
				$totals[ $label ] = ( $totals[ $label ] ?? 0 ) + (int) $row->total;
			} elseif ( in_array( $row->post_type, array( 'post', 'page' ), true ) && ! in_array( $row->post_status, Nextinator_Content_Exporter::STATUSES, true ) ) {
				$totals[ "the type \"$row->post_type\" with the status \"$row->post_status\"" ] = (int) $row->total;
			}
		}

		$rows  = $wpdb->get_results( // phpcs:ignore WordPress.DB.DirectDatabaseQuery
			"SELECT taxonomy, COUNT(*) AS total FROM $wpdb->term_taxonomy GROUP BY taxonomy ORDER BY taxonomy"
		);
		$known = array_merge( get_taxonomies( array( '_builtin' => true ) ), self::KNOWN_TAXONOMIES );
		foreach ( $rows as $row ) {
			if ( ! in_array( $row->taxonomy, $known, true ) ) {
				$totals[ "the taxonomy \"$row->taxonomy\"" ] = (int) $row->total;
			}
		}

		foreach ( $totals as $label => $total ) {
			$items = 1 === $total ? '1 item' : "$total items";
			$verb  = 1 === $total ? "isn't" : "aren't";
			$package->add_problem( 'unsupported-content', "The site has $items of $label, which $verb exported." );
		}
	}

	/**
	 * The versions that the site runs.
	 *
	 * @return array<string, mixed>
	 */
	private static function describe_software(): array {
		$theme   = wp_get_theme();
		$parent  = $theme->parent();
		$plugins = self::get_active_plugins();

		return array(
			'wordpress'    => wp_get_wp_version(),
			'php'          => PHP_VERSION,
			'theme'        => self::describe_theme( $theme ),
			'parentTheme'  => $parent ? self::describe_theme( $parent ) : null,
			'isBlockTheme' => wp_is_block_theme(),
			'pageBuilders' => array_values( array_intersect_key( $plugins, array_flip( self::PAGE_BUILDERS ) ) ),
			'seoPlugin'    => $plugins[ self::SEO_PLUGIN ] ?? null,
		);
	}

	/**
	 * The active plugins.
	 *
	 * @return array<string, array{slug: string, name: string, version: string}> By folder name.
	 */
	private static function get_active_plugins(): array {
		require_once ABSPATH . 'wp-admin/includes/plugin.php';

		$plugins = array();
		foreach ( get_plugins() as $file => $details ) {
			if ( is_plugin_active( $file ) ) {
				$slug             = dirname( $file );
				$plugins[ $slug ] = array(
					'slug'    => $slug,
					'name'    => $details['Name'],
					'version' => $details['Version'],
				);
			}
		}
		return $plugins;
	}

	/**
	 * A theme's name and version.
	 *
	 * @param WP_Theme $theme The theme.
	 * @return array{slug: string, name: string, version: string}
	 */
	private static function describe_theme( WP_Theme $theme ): array {
		return array(
			'slug'    => $theme->get_stylesheet(),
			'name'    => (string) $theme->get( 'Name' ),
			'version' => (string) $theme->get( 'Version' ),
		);
	}
}
