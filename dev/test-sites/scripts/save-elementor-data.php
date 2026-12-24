<?php
/**
 * Writes one site's Elementor pages and site-wide settings as JSON files.
 * Run by save-elementor-data.sh inside a wordpress:cli container.
 */

function wpn_decode_meta( int $post_id, string $key, string $label ): mixed {
	$json = get_post_meta( $post_id, $key, true );
	try {
		return json_decode( $json, false, 512, JSON_THROW_ON_ERROR );
	} catch ( JsonException | TypeError $e ) {
		WP_CLI::error( "$label: $key is not valid JSON: " . $e->getMessage() );
	}
}

function wpn_write_json( string $file, array $data ): void {
	$flags = JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION | JSON_THROW_ON_ERROR;
	$json  = json_encode( $data, $flags ) . "\n";
	if ( file_put_contents( $file, $json ) !== strlen( $json ) ) {
		WP_CLI::error( "Could not write $file" );
	}
}

function wpn_saved_page( WP_Post $page ): array {
	$elements = wpn_decode_meta( $page->ID, '_elementor_data', "Page $page->post_name (ID $page->ID)" );
	if ( ! is_array( $elements ) ) {
		WP_CLI::error( "Page $page->post_name (ID $page->ID): _elementor_data is not a list of elements" );
	}

	return [
		'id'            => $page->ID,
		'slug'          => $page->post_name,
		'title'         => $page->post_title,
		'status'        => $page->post_status,
		'is_front_page' => 'page' === get_option( 'show_on_front' ) && (int) get_option( 'page_on_front' ) === $page->ID,
		'elements'      => $elements,
	];
}

function wpn_saved_image( WP_Post $image ): array {
	$url  = wp_get_attachment_url( $image->ID );
	$meta = wp_get_attachment_metadata( $image->ID );
	if ( ! $url || ! isset( $meta['width'], $meta['height'], $meta['sizes'] ) ) {
		WP_CLI::error( "Image $image->post_name (ID $image->ID): its URL or metadata is missing" );
	}

	$sizes = [];
	foreach ( $meta['sizes'] as $name => $size ) {
		$sizes[ $name ] = [
			'url'    => dirname( $url ) . '/' . $size['file'],
			'width'  => $size['width'],
			'height' => $size['height'],
		];
	}

	return [
		'id'     => $image->ID,
		'url'    => $url,
		'alt'    => get_post_meta( $image->ID, '_wp_attachment_image_alt', true ),
		'width'  => $meta['width'],
		'height' => $meta['height'],
		'sizes'  => (object) $sizes,
	];
}

function wpn_global_variables( int $kit_id ): object {
	if ( ! metadata_exists( 'post', $kit_id, '_elementor_global_variables' ) ) {
		return new stdClass();
	}
	$stored = wpn_decode_meta( $kit_id, '_elementor_global_variables', 'Elementor kit' );
	if ( ! isset( $stored->data ) ) {
		WP_CLI::error( 'Elementor kit: _elementor_global_variables has no data' );
	}
	return (object) $stored->data;
}

function wpn_has_global_classes( int $kit_id ): bool {
	$stored_in_kit   = json_decode( (string) get_post_meta( $kit_id, '_elementor_global_classes', true ), true );
	$stored_as_posts = get_post_meta( $kit_id, '_elementor_global_classes_order', true );
	return ! empty( $stored_in_kit['items'] ) || ! empty( $stored_as_posts['order'] );
}

function wpn_saved_site_settings(): array {
	$kit_id   = (int) get_option( 'elementor_active_kit' );
	$settings = get_post_meta( $kit_id, '_elementor_page_settings', true );
	if ( ! is_array( $settings ) ) {
		WP_CLI::error( 'The Elementor kit with the global colors and fonts is missing' );
	}

	if ( wpn_has_global_classes( $kit_id ) ) {
		WP_CLI::error( "The site has Elementor global classes, which this script doesn't save" );
	}

	$images = get_posts( [
		'post_type'      => 'attachment',
		'post_mime_type' => 'image',
		'posts_per_page' => -1,
		'orderby'        => 'ID',
		'order'          => 'ASC',
	] );

	return [
		'kit_settings'     => $settings,
		'global_variables' => wpn_global_variables( $kit_id ),
		'images'           => array_map( 'wpn_saved_image', $images ),
	];
}

$folder = $args[0] ?? '';
if ( ! is_dir( "$folder/pages" ) ) {
	WP_CLI::error( 'Pass an output folder that contains a pages folder' );
}

$pages = get_posts( [
	'post_type'      => 'page',
	'post_status'    => 'any',
	'meta_key'       => '_elementor_data',
	'posts_per_page' => -1,
	'orderby'        => 'ID',
	'order'          => 'ASC',
] );
if ( ! $pages ) {
	WP_CLI::error( 'No Elementor pages found. Create the test content with ./setup.sh first.' );
}

foreach ( $pages as $page ) {
	$file = "$folder/pages/$page->post_name.json";
	if ( '' === $page->post_name || file_exists( $file ) ) {
		WP_CLI::error( "Page ID $page->ID needs a slug that no other page has" );
	}
	wpn_write_json( $file, wpn_saved_page( $page ) );
}
wpn_write_json( "$folder/site.json", wpn_saved_site_settings() );

WP_CLI::success( home_url() . ': saved ' . count( $pages ) . ' pages and the site-wide settings' );
