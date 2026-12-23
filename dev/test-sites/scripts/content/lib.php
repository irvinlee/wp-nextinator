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
	$is_layout = in_array( $type, [ 'e-flexbox', 'e-div-block' ], true );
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
 * A placeholder PNG drawn with GD, imported into the media library once.
 */
function wpn_image( string $slug, string $label, array $rgb, string $alt ): int {
	$existing = wpn_find_post( $slug, 'attachment' );
	if ( $existing ) {
		return $existing->ID;
	}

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

	$id = media_handle_sideload(
		[ 'name' => $slug . '.png', 'tmp_name' => $tmp ],
		0,
		$label,
		[ 'post_name' => $slug, 'post_date' => '2026-01-05 09:00:00' ]
	);
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( "Image $slug: " . $id->get_error_message() );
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
		if ( ! empty( $el['elements'] ) ) {
			wpn_count_elements( $el['elements'], $counts );
		}
	}
	ksort( $counts );
	return $counts;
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

function wpn_category( string $name ): int {
	$term = term_exists( $name, 'category' );
	if ( ! $term ) {
		$term = wp_insert_term( $name, 'category' );
	}
	return (int) $term['term_id'];
}
