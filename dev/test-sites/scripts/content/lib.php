<?php
/**
 * Helpers for building test content through WordPress and Elementor's own
 * APIs. Loaded by create-content.php inside a wordpress:cli container.
 *
 * Element IDs are derived from the page slug and a counter, so rerunning
 * the script produces the same IDs.
 */

use Elementor\Plugin;

/* ---------- IDs ---------- */

function wpn_reset_ids( string $seed ): void {
	$GLOBALS['wpn_id_seed']    = $seed;
	$GLOBALS['wpn_id_counter'] = 0;
}

function wpn_id(): string {
	$GLOBALS['wpn_id_counter']++;
	return substr( md5( $GLOBALS['wpn_id_seed'] . '#' . $GLOBALS['wpn_id_counter'] ), 0, 7 );
}

/* ---------- Classic (older format) elements ---------- */

function c_section( array $columns, array $settings = [], bool $inner = false ): array {
	// Columns have the same isInner as their section, as in Elementor's editor.
	foreach ( $columns as &$column ) {
		$column['isInner'] = $inner;
	}
	unset( $column );

	return [
		'id'       => wpn_id(),
		'elType'   => 'section',
		'isInner'  => $inner,
		'settings' => $settings,
		'elements' => $columns,
	];
}

function c_column( int $size, array $children, array $settings = [] ): array {
	return [
		'id'       => wpn_id(),
		'elType'   => 'column',
		'isInner'  => false,
		'settings' => array_merge( [ '_column_size' => $size, '_inline_size' => null ], $settings ),
		'elements' => $children,
	];
}

function c_container( array $children, array $settings = [], bool $inner = false ): array {
	return [
		'id'       => wpn_id(),
		'elType'   => 'container',
		'isInner'  => $inner,
		'settings' => $settings,
		'elements' => $children,
	];
}

function c_widget( string $type, array $settings, array $children = [] ): array {
	return [
		'id'         => wpn_id(),
		'elType'     => 'widget',
		'widgetType' => $type,
		'settings'   => $settings,
		'elements'   => $children,
	];
}

function c_repeater_item( array $fields ): array {
	return array_merge( [ '_id' => wpn_id() ], $fields );
}

function c_image_setting( int $attachment_id ): array {
	return [
		'id'     => $attachment_id,
		'url'    => wp_get_attachment_url( $attachment_id ),
		'alt'    => get_post_meta( $attachment_id, '_wp_attachment_image_alt', true ),
		'source' => 'library',
	];
}

/* ---------- Atomic (Elementor 4) elements ---------- */

function a_string( string $value ): array {
	return [ '$$type' => 'string', 'value' => $value ];
}

/** Text props of e-heading, e-paragraph and e-button. */
function a_text( string $value ): array {
	return [ '$$type' => 'escaped-html', 'value' => $value ];
}

/**
 * Whole numbers stay integers: Elementor's size check accepts a zero size
 * only as the integer 0, not 0.0.
 *
 * @param int|float $n
 * @return int|float
 */
function a_number_value( $n ) {
	return (float) (int) $n === (float) $n ? (int) $n : (float) $n;
}

/** @param int|float $size */
function a_size( $size, string $unit = 'px' ): array {
	return [ '$$type' => 'size', 'value' => [ 'size' => a_number_value( $size ), 'unit' => $unit ] ];
}

function a_color( string $hex ): array {
	return [ '$$type' => 'color', 'value' => $hex ];
}

/** Flex item sizing: grow, shrink and basis. */
/**
 * @param int|float $grow
 * @param int|float $shrink
 * @param int|float $basis
 */
function a_flex( $grow, $shrink, $basis, string $unit = 'px' ): array {
	return [
		'$$type' => 'flex',
		'value'  => [
			'flexGrow'   => [ '$$type' => 'number', 'value' => a_number_value( $grow ) ],
			'flexShrink' => [ '$$type' => 'number', 'value' => a_number_value( $shrink ) ],
			'flexBasis'  => a_size( $basis, $unit ),
		],
	];
}

/** Background with a color, plain (a_color) or a global variable. */
function a_background( array $color ): array {
	return [ '$$type' => 'background', 'value' => [ 'color' => $color ] ];
}

function a_link( string $url ): array {
	return [
		'$$type' => 'link',
		'value'  => [ 'destination' => [ '$$type' => 'url', 'value' => $url ] ],
	];
}

function a_image( int $attachment_id ): array {
	return [
		'$$type' => 'image',
		'value'  => [
			'src'  => [
				'$$type' => 'image-src',
				'value'  => [ 'id' => [ '$$type' => 'image-attachment-id', 'value' => $attachment_id ] ],
			],
			'size' => a_string( 'large' ),
		],
	];
}

/**
 * An atomic element or widget. $style_props, if given, become the element's
 * local style (desktop, no state), applied through its classes setting.
 */
function a_element( string $type, array $settings = [], array $children = [], array $style_props = [] ): array {
	$id       = wpn_id();
	$is_layout = null !== Plugin::$instance->elements_manager->get_element_types( $type );
	$styles   = [];

	if ( $style_props ) {
		$style_id            = 'e-' . $id . '-' . substr( md5( $id . 'style' ), 0, 7 );
		$styles[ $style_id ] = [
			'id'       => $style_id,
			'label'    => 'local',
			'type'     => 'class',
			'variants' => [
				[
					'meta'       => [ 'breakpoint' => 'desktop', 'state' => null ],
					'props'      => $style_props,
					'custom_css' => null,
				],
			],
		];
		$settings['classes'] = [ '$$type' => 'classes', 'value' => [ $style_id ] ];
	}

	$element = [
		'id'       => $id,
		'elType'   => $is_layout ? $type : 'widget',
		'settings' => $settings,
		'elements' => $children,
		'styles'   => $styles,
		'isInner'  => false,
	];

	if ( ! $is_layout ) {
		$element['widgetType'] = $type;
	}

	return $element;
}

/* ---------- WordPress content ---------- */

function wpn_find_post( string $slug, string $post_type ): ?WP_Post {
	$posts = get_posts( [
		'name'           => $slug,
		'post_type'      => $post_type,
		'post_status'    => 'any',
		'posts_per_page' => 1,
	] );
	return $posts[0] ?? null;
}

/**
 * A placeholder PNG drawn with GD, in the media library. An existing image
 * is updated in place, so its ID and URL stay the same.
 */
function wpn_image( string $slug, string $label, array $rgb, string $alt ): int {
	$date     = '2026-01-05 09:00:00';
	$existing = wpn_find_post( $slug, 'attachment' );

	$img = imagecreatetruecolor( 1200, 800 );
	imagefill( $img, 0, 0, imagecolorallocate( $img, ...$rgb ) );
	$white = imagecolorallocate( $img, 255, 255, 255 );
	imagestring( $img, 5, 40, 40, $label, $white );

	$tmp = wp_tempnam( $slug . '.png' );
	imagepng( $img, $tmp );
	imagedestroy( $img );

	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';

	if ( $existing ) {
		$id = wp_update_post( [
			'ID'            => $existing->ID,
			'post_title'    => $label,
			'post_date'     => $date,
			'post_date_gmt' => get_gmt_from_date( $date ),
		], true );
	} else {
		$id = media_handle_sideload(
			[ 'name' => $slug . '.png', 'tmp_name' => $tmp ],
			0,
			$label,
			[ 'post_name' => $slug, 'post_date' => $date ]
		);
	}
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( "Image $slug: " . $id->get_error_message() );
	}

	if ( $existing ) {
		$file = get_attached_file( $id );
		if ( ! file_exists( $file ) || md5_file( $tmp ) !== md5_file( $file ) ) {
			if ( ! copy( $tmp, $file ) ) {
				WP_CLI::error( "Image $slug: could not write $file" );
			}
			wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $file ) );
		}
		unlink( $tmp );
	}
	update_post_meta( $id, '_wp_attachment_image_alt', $alt );
	return $id;
}

/**
 * Create or update an Elementor page and save its elements through
 * Elementor's Document::save(). Then check nothing was dropped.
 */
function wpn_elementor_page( string $slug, string $title, array $elements, string $status = 'publish', string $date = '2026-01-10 09:00:00' ): int {
	$post = wpn_find_post( $slug, 'page' );

	if ( $post ) {
		$post_id = $post->ID;
	} else {
		$document = Plugin::$instance->documents->create( 'wp-page', [
			'post_title'  => $title,
			'post_name'   => $slug,
			'post_status' => 'draft',
			'post_date'   => $date,
		] );
		if ( is_wp_error( $document ) ) {
			WP_CLI::error( "Page $slug: " . $document->get_error_message() );
		}
		$post_id = $document->get_main_id();
	}

	$document = Plugin::$instance->documents->get( $post_id, false );
	$document->set_is_built_with_elementor( true );

	$saved = $document->save( [
		'elements' => $elements,
		'settings' => [ 'post_title' => $title, 'post_status' => $status ],
	] );
	if ( ! $saved ) {
		WP_CLI::error( "Page $slug: Elementor refused to save it" );
	}

	// Saving gives a new draft the current time and keeps an existing page's
	// old date. Only update if needed, because each update adds a revision.
	if ( get_post( $post_id )->post_date !== $date ) {
		$dated = wp_update_post( [
			'ID'            => $post_id,
			'post_date'     => $date,
			'post_date_gmt' => get_gmt_from_date( $date ),
			'edit_date'     => true,
		], true );
		if ( is_wp_error( $dated ) ) {
			WP_CLI::error( "Page $slug: " . $dated->get_error_message() );
		}
	}

	wpn_check_saved( $slug, $post_id, $elements );
	WP_CLI::log( "  $slug (ID $post_id, $status)" );
	return $post_id;
}

/** Element and style counts by type, for comparing sent with saved. */
function wpn_count_elements( array $elements, array &$counts = [] ): array {
	foreach ( $elements as $el ) {
		$key            = $el['elType'] . ( isset( $el['widgetType'] ) ? ':' . $el['widgetType'] : '' );
		$counts[ $key ] = ( $counts[ $key ] ?? 0 ) + 1;
		if ( ! empty( $el['styles'] ) ) {
			$counts['(styles)'] = ( $counts['(styles)'] ?? 0 ) + count( $el['styles'] );
			foreach ( $el['styles'] as $style ) {
				foreach ( $style['variants'] ?? [] as $variant ) {
					$counts['(style props)'] = ( $counts['(style props)'] ?? 0 ) + count( $variant['props'] ?? [] );
				}
			}
		}
		if ( ! empty( $el['interactions']['items'] ) ) {
			$counts['(interactions)'] = ( $counts['(interactions)'] ?? 0 ) + count( $el['interactions']['items'] );
		}
		if ( ! empty( $el['elements'] ) ) {
			wpn_count_elements( $el['elements'], $counts );
		}
	}
	ksort( $counts );
	return $counts;
}

/**
 * Each element's settings by element ID, for comparing sent with saved. Keys
 * are sorted because Elementor saves them in its own order. Elementor leaves
 * out empty settings, so a missing key counts as empty.
 */
function wpn_settings_by_id( array $elements, array &$settings = [] ): array {
	foreach ( $elements as $el ) {
		$settings[ $el['id'] ] = wpn_sort_keys( $el['settings'] ?? [] );
		if ( ! empty( $el['elements'] ) ) {
			wpn_settings_by_id( $el['elements'], $settings );
		}
	}
	return $settings;
}

function wpn_sort_keys( array $data ): array {
	ksort( $data );
	foreach ( $data as $key => $value ) {
		if ( is_array( $value ) ) {
			$data[ $key ] = wpn_sort_keys( $value );
		}
	}
	return $data;
}

function wpn_check_saved( string $slug, int $post_id, array $sent ): void {
	$raw   = get_post_meta( $post_id, '_elementor_data', true );
	$saved = is_string( $raw ) ? json_decode( $raw, true ) : $raw;
	if ( ! is_array( $saved ) ) {
		WP_CLI::error( "Page $slug: _elementor_data is missing or not JSON" );
	}

	$expected = wpn_count_elements( $sent );
	$actual   = wpn_count_elements( $saved );
	if ( $expected !== $actual ) {
		WP_CLI::error( "Page $slug: saved data differs from what was sent.\nSent:  " . wp_json_encode( $expected ) . "\nSaved: " . wp_json_encode( $actual ) );
	}

	// Through JSON like the saved data, so number types match.
	$expected = wpn_settings_by_id( json_decode( wp_json_encode( $sent ), true ) );
	$actual   = wpn_settings_by_id( $saved );
	foreach ( $expected as $id => $settings ) {
		$saved_settings = $actual[ $id ] ?? [];
		if ( $settings !== $saved_settings ) {
			WP_CLI::error( "Page $slug: saved settings of element $id differ from what was sent.\nSent:  " . wp_json_encode( $settings ) . "\nSaved: " . wp_json_encode( $saved_settings ) );
		}
	}
}

function wpn_post( string $slug, string $title, string $content, string $date, array $categories, string $status = 'publish' ): int {
	$data = [
		'post_type'     => 'post',
		'post_name'     => $slug,
		'post_title'    => $title,
		'post_content'  => $content,
		'post_status'   => $status,
		'post_date'     => $date,
		'post_category' => array_map( 'wpn_category', $categories ),
	];
	$post = wpn_find_post( $slug, 'post' );
	if ( $post ) {
		$data['ID'] = $post->ID;
	}
	$id = wp_insert_post( $data, true );
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( "Post $slug: " . $id->get_error_message() );
	}
	WP_CLI::log( "  $slug (ID $id, $status)" );
	return $id;
}

function wpn_category( string $name, int $parent = 0 ): int {
	$term = term_exists( $name, 'category', $parent );
	if ( ! $term ) {
		$term = wp_insert_term( $name, 'category', [ 'parent' => $parent ] );
	}
	return (int) $term['term_id'];
}

/** Yoast SEO's title and description for one post. Both can hold Yoast's placeholders. */
function wpn_yoast( int $post_id, string $title, string $description ): void {
	WPSEO_Meta::set_value( 'title', $title, $post_id );
	WPSEO_Meta::set_value( 'metadesc', $description, $post_id );
}

/* ---------- Items with every status, and other special cases ---------- */

/** Creates the same special posts and pages on any site, so exports can be tested with them. */
function wpn_special_items( int $parent_page, int $image ): void {
	WP_CLI::log( 'Special items:' );
	$author = get_user_by( 'login', 'pim-local-login' );
	$author = wp_insert_user( [
		'ID'           => $author ? $author->ID : 0,
		'user_login'   => 'pim-local-login',
		'user_pass'    => wp_generate_password(),
		'user_email'   => 'pim@example.com',
		'user_nicename' => 'pim',
		'display_name' => 'Pim Alder & co',
		'description'  => 'Bakes before sunrise.',
		'role'         => 'author',
	] );
	if ( is_wp_error( $author ) ) {
		WP_CLI::error( 'Author pim: ' . $author->get_error_message() );
	}

	$text = static function ( string $sentence ): string {
		return "<!-- wp:paragraph -->\n<p>$sentence</p>\n<!-- /wp:paragraph -->";
	};

	wpn_block_post( 'post', 'summer-hours', 'Summer hours', $text( 'Scheduled: we close at noon.' ), [
		'post_status'   => 'future',
		'post_date'     => '2036-06-01 08:00:00',
		'post_category' => [ wpn_category( 'News' ) ],
	] );
	wpn_block_post( 'post', 'how-to-slice-rye', 'How to slice rye', $text( 'Pending: wait a day.' ), [
		'post_status' => 'pending',
		'post_author' => $author,
	] );
	wpn_block_post( 'page', 'staff-notes', 'Staff notes', $text( 'Private: the spare key is behind the flour.' ), [
		'post_status' => 'private',
		'post_date'   => '2026-03-05 08:00:00',
		'menu_order'  => 3,
	] );

	$suppliers = wpn_block_post( 'post', 'our-suppliers', 'Our "best" suppliers \\ café & mill 🍞', $text( 'Protected: for partners only.' ) . "\n\n<!-- wp:nextpage -->\n<!--nextpage-->\n<!-- /wp:nextpage -->\n\n" . $text( 'C:\\mill\\new "stone" grinder' ), [
		'post_date'     => '2026-03-03 08:00:00',
		'post_password' => 'flour-local-only',
		'post_excerpt'  => 'Who grows our grain.',
		'post_author'   => $author,
		'post_category' => [ wpn_category( 'Recipes', wpn_category( 'Baking' ) ) ],
		'tags_input'    => [ 'Grain', 'Salt & pepper' ],
	] );
	set_post_thumbnail( $suppliers, $image );
	stick_post( $suppliers );

	wpn_block_post( 'page', 'allergies', 'Allergies', $text( 'Our kitchen handles wheat, nuts, eggs and dairy.' ), [
		'post_date'   => '2026-01-11 09:00:00',
		'post_parent' => $parent_page,
	] );

	// Its author and featured image no longer exist. WordPress only allows that afterwards.
	$orphan = wpn_block_post( 'post', 'the-old-oven', 'The old oven', $text( 'Written by someone who left.' ), [ 'post_date' => '2026-01-20 08:00:00' ] );
	update_post_meta( $orphan, '_thumbnail_id', 999999 );
	$GLOBALS['wpdb']->update( $GLOBALS['wpdb']->posts, [ 'post_author' => 999999 ], [ 'ID' => $orphan ] );
	clean_post_cache( $orphan );

	if ( ! get_posts( [ 'name' => 'burnt-loaf__trashed', 'post_status' => 'trash' ] ) ) {
		wp_trash_post( wpn_block_post( 'post', 'burnt-loaf', 'Burnt loaf', $text( 'In the trash.' ) ) );
	}
}

/* ---------- Block theme content ---------- */

/** Create or update a post found by its slug and type. Returns its ID. */
function wpn_block_post( string $post_type, string $slug, string $title, string $content, array $extra = [] ): int {
	$existing = wpn_find_post( $slug, $post_type );
	$id       = wp_insert_post( wp_slash( array_merge( [
		'ID'           => $existing ? $existing->ID : 0,
		'post_type'    => $post_type,
		'post_name'    => $slug,
		'post_title'   => $title,
		'post_content' => $content,
		'post_status'  => 'publish',
		'post_date'    => '2026-01-10 09:00:00',
	], $extra ) ), true );
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( "$post_type $slug: " . $id->get_error_message() );
	}
	WP_CLI::log( "  $post_type $slug (ID $id)" );
	return $id;
}

/** The site owner's version of one of the theme's template parts, as the site editor saves it. */
function wpn_template_part( string $slug, string $area, string $title, string $content ): int {
	return wpn_block_post( 'wp_template_part', $slug, $title, $content, [
		'tax_input' => [
			'wp_theme'              => [ get_stylesheet() ],
			'wp_template_part_area' => [ $area ],
		],
	] );
}

/** The site owner's changes to the theme's styles, as the site editor saves them. */
function wpn_global_styles( array $settings, array $styles ): void {
	$id     = WP_Theme_JSON_Resolver::get_user_global_styles_post_id();
	$result = wp_update_post( wp_slash( [
		'ID'           => $id,
		'post_content' => wp_json_encode( [
			'version'                     => WP_Theme_JSON::LATEST_SCHEMA,
			'isGlobalStylesUserThemeJSON' => true,
			'settings'                    => $settings,
			'styles'                      => $styles,
		] ),
	] ), true );
	if ( is_wp_error( $result ) ) {
		WP_CLI::error( 'Global styles: ' . $result->get_error_message() );
	}
	WP_CLI::log( "  wp_global_styles (ID $id)" );
}
