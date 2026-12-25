<?php
/**
 * Creates pages that use nearly every feature of the free Elementor plugin.
 * Safe to rerun: everything is found by its name and updated in place, except
 * the menu's items, which are recreated.
 *
 * Run inside a wordpress:cli container:
 *   wp eval-file /scripts/content/create-feature-content.php --user=admin --context=admin
 *
 * The bakery, people and text are invented.
 */

use Elementor\Modules\Components\Components_Repository;
use Elementor\Modules\Components\Documents\Component;
use Elementor\Modules\GlobalClasses\Global_Classes_Parser;
use Elementor\Modules\GlobalClasses\Global_Classes_Repository;
use Elementor\Modules\Promotions\Widgets\Pro_Widget_Promotion;
use Elementor\Plugin;

require __DIR__ . '/lib.php';
require __DIR__ . '/features/helpers.php';
require __DIR__ . '/features/check-settings.php';

/** Free widgets that no page uses, each with the reason. */
const WPN_UNUSED_WIDGETS = [
	'common'                  => 'holds the settings that all widgets share',
	'common-base'             => 'holds the settings that all widgets share',
	'common-optimized'        => 'holds the settings that all widgets share',
	'inner-section'           => 'a button in the editor that adds a section',
	'read-more'               => 'only works inside a list of posts',
	'sidebar'                 => 'the theme has no widget areas',
	'wp-widget-rss'           => 'needs a feed from another website',
	'e-form'                  => 'Elementor Pro',
	'e-collection-loop'       => 'Elementor Pro',
	'e-carousel'              => 'Elementor Pro',
];

if ( ! is_admin() ) {
	WP_CLI::error( 'Add --context=admin. Without it, Elementor hides which values each setting allows, so they can\'t be checked.' );
}

$plugin = Plugin::$instance;
$kit    = $plugin->kits_manager->get_active_kit();
$design = $kit->get_meta( '_elementor_page_settings' );

/* ---------- Site-wide design ---------- */

$font = static fn( string $id, string $title, string $family, string $weight ): array => [
	'_id'                    => $id,
	'title'                  => $title,
	'typography_typography'  => 'custom',
	'typography_font_family' => $family,
	'typography_font_weight' => $weight,
];
$kit->save( [ 'settings' => array_merge( is_array( $design ) ? $design : [], [
	'system_colors'             => [
		[ '_id' => 'primary', 'title' => 'Primary', 'color' => '#7A3E1D' ],
		[ '_id' => 'secondary', 'title' => 'Secondary', 'color' => '#E9C46A' ],
		[ '_id' => 'text', 'title' => 'Text', 'color' => '#2B2B2B' ],
		[ '_id' => 'accent', 'title' => 'Accent', 'color' => '#2A9D8F' ],
	],
	'custom_colors'             => [
		[ '_id' => 'cream', 'title' => 'Cream', 'color' => '#FFF8EC' ],
		[ '_id' => 'berry', 'title' => 'Berry', 'color' => '#9B2C4B' ],
	],
	'system_typography'         => [
		$font( 'primary', 'Primary', 'Playfair Display', '700' ),
		$font( 'secondary', 'Secondary', 'Lato', '600' ),
		$font( 'text', 'Text', 'Lato', '400' ),
		$font( 'accent', 'Accent', 'Lato', '700' ),
	],
	'link_normal_color'         => '#9B2C4B',
	'link_hover_color'          => '#7A3E1D',
	'h2_typography_typography'  => 'custom',
	'h2_typography_font_family' => 'Playfair Display',
	'h2_typography_font_size'   => f_size( 36 ),
	'button_text_color'         => '#FFFFFF',
	'button_border_radius'      => f_box( 6, 6, 6, 6 ),
	'container_width'           => f_size( 1100 ),
] ) ] );

$variable_service = new \Elementor\Modules\Variables\Services\Variables_Service(
	new \Elementor\Modules\Variables\Storage\Variables_Repository( $kit ),
	new \Elementor\Modules\Variables\Services\Batch_Operations\Batch_Processor()
);
$GLOBALS['wpn_variables'] = [];
foreach ( [
	[ 'brand-crust', 'global-color-variable', '#7A3E1D' ],
	[ 'heading-font', 'global-font-variable', 'Playfair Display' ],
] as [ $label, $type, $value ] ) {
	$found = $variable_service->find_by_label_or_id( $label );
	if ( ! $found ) {
		$found = $variable_service->create( [ 'label' => $label, 'type' => $type, 'value' => $value ] )['variable'];
	} elseif ( $found['type'] !== $type ) {
		WP_CLI::error( "Variable $label is a {$found['type']}, but the pages need a $type. Elementor can't change a variable's type. Delete it in Elementor's Variables Manager, then run setup.sh again." );
	} elseif ( $found['value'] !== $value ) {
		$variable_service->update( $found['id'], [ 'value' => $value ] );
	}
	$GLOBALS['wpn_variables'][ $label ] = $found['id'];
}

$classes = [];
foreach ( [
	'Card'      => [
		a_variant( [ 'background' => a_background( a_color( '#FFF8EC' ) ), 'padding' => a_size( 24 ), 'border-radius' => a_size( 12 ) ] ),
		a_variant( [ 'background' => a_background( a_color( '#E9C46A' ) ) ], 'desktop', 'hover' ),
		a_variant( [ 'padding' => a_size( 12 ) ], 'mobile' ),
	],
	'Highlight' => [ a_variant( [ 'color' => a_color( '#9B2C4B' ), 'font-weight' => a_string( '700' ) ] ) ],
] as $label => $variants ) {
	$id             = 'g-' . substr( md5( "class $label" ), 0, 7 );
	$classes[ $id ] = [ 'id' => $id, 'type' => 'class', 'label' => $label, 'variants' => $variants ];
}
$parsed = Global_Classes_Parser::make()->parse( [ 'items' => $classes, 'order' => array_keys( $classes ) ] );
if ( ! $parsed->is_valid() ) {
	WP_CLI::error( 'Global classes: ' . $parsed->errors()->to_string() );
}
Global_Classes_Repository::make()->put( $parsed->unwrap()['items'], $parsed->unwrap()['order'] );
$GLOBALS['wpn_classes'] = array_column( $classes, 'id', 'label' );
WP_CLI::log( 'Design: colors, fonts, ' . count( $GLOBALS['wpn_variables'] ) . ' variables and ' . count( $classes ) . ' classes' );

/* ---------- Images, video and audio ---------- */

$GLOBALS['wpn_images'] = [];
foreach ( [
	[ 'wpn-sample-loaf', 'Sourdough loaf', [ 122, 62, 29 ], 'A round sourdough loaf on a board' ],
	[ 'wpn-sample-counter', 'Shop counter', [ 42, 157, 143 ], 'The shop counter with pastries' ],
	[ 'wpn-sample-oven', 'Bread oven', [ 180, 90, 40 ], 'Loaves going into a stone oven' ],
	[ 'wpn-sample-rye', 'Seeded rye', [ 90, 70, 50 ], 'Slices of seeded rye' ],
	[ 'wpn-sample-buns', 'Cardamom buns', [ 155, 44, 75 ], 'A tray of cardamom buns' ],
] as [ $slug, $label, $color, $alt ] ) {
	$GLOBALS['wpn_images'][ $slug ] = wpn_image( $slug, $label, $color, $alt );
}
$GLOBALS['wpn_video'] = wpn_media_file( 'wpn-warm-oven', 'Warm oven', 'webm', file_get_contents( __DIR__ . '/media/warm-oven.webm' ) );
$GLOBALS['wpn_audio'] = wpn_media_file( 'wpn-oven-bell', 'Oven bell', 'wav', wpn_tone() );

/* ---------- Posts and menu ---------- */

WP_CLI::log( 'Posts:' );
foreach ( [
	[ 'spring-opening-hours', 'Spring opening hours', 'We open an hour earlier from March.', '2026-03-01 08:00:00', 'News' ],
	[ 'how-to-slice-rye', 'How to slice rye', 'Wait a day, then use a long knife.', '2026-04-12 08:00:00', 'Baking' ],
	[ 'a-new-oven', 'A new oven', 'It arrived in eleven parts.', '2026-06-20 08:00:00', 'News' ],
] as [ $slug, $title, $text, $date, $category ] ) {
	wp_set_post_tags( wpn_post( $slug, $title, "<!-- wp:paragraph -->\n<p>$text</p>\n<!-- /wp:paragraph -->", $date, [ $category ] ), [ 'bakery', strtolower( $category ) ] );
}

wpn_date_default_post( '2026-12-25 08:16:00' );

$menu                = wp_get_nav_menu_object( 'Main menu' );
$GLOBALS['wpn_menu'] = $menu ? $menu->term_id : wp_create_nav_menu( 'Main menu' );

/* ---------- Component ---------- */

wpn_reset_ids( 'component-product' );
$component_text = static fn( string $key, string $text ): array => a_typed( 'overridable', [
	'override_key' => $key,
	'origin_value' => a_text( $text ),
] );
$product_name   = a_element( 'e-heading', [ 'title' => $component_text( 'product-name', 'Country sourdough' ), 'tag' => a_string( 'h3' ) ] );
$product_price  = a_element( 'e-paragraph', [ 'paragraph' => $component_text( 'product-price', '6.50' ) ] );
$product        = [ a_element( 'e-flexbox', [], [ $product_name, $product_price ], [ 'padding' => a_size( 16 ), 'border-width' => a_size( 1 ), 'border-style' => a_string( 'solid' ), 'border-color' => a_color( '#7A3E1D' ), 'justify-content' => a_string( 'space-between' ) ] ) ];
$found          = get_posts( [ 'post_type' => Component::TYPE, 'title' => 'Product', 'post_status' => 'any', 'fields' => 'ids' ] );
$component_id   = $found[0] ?? Components_Repository::make()->create( 'Product', $product, 'publish', 'component-product' );
$component      = $plugin->documents->get( $component_id, false );
$component->save( [ 'elements' => $product ] );

$override = static fn( string $key, string $label, array $element, string $prop ): array => [
	'overrideKey' => $key,
	'label'       => $label,
	'elementId'   => $element['id'],
	'propKey'     => $prop,
	'elType'      => 'widget',
	'widgetType'  => $element['widgetType'],
	'originValue' => $element['settings'][ $prop ]['value']['origin_value'],
	'groupId'     => 'product',
];
$result   = $component->update_overridable_props( [
	'props'  => [
		'product-name'  => $override( 'product-name', 'Name', $product_name, 'title' ),
		'product-price' => $override( 'product-price', 'Price', $product_price, 'paragraph' ),
	],
	'groups' => [
		'items' => [ 'product' => [ 'id' => 'product', 'label' => 'Product', 'props' => [ 'product-name', 'product-price' ] ] ],
		'order' => [ 'product' ],
	],
] );
if ( ! $result->is_valid() ) {
	WP_CLI::error( 'Component: ' . $result->errors()->to_string() );
}
wpn_check_saved( 'component', $component_id, $product );
$GLOBALS['wpn_component'] = $component_id;

/* ---------- Pages ---------- */

$pages     = [];
$used      = [];
$problems  = [];
$realistic = ( require __DIR__ . '/features/realistic.php' )();
foreach ( [
	[ 'home', 'Home', $realistic['home'] ],
	[ 'services', 'Services', $realistic['services'] ],
	[ 'contact', 'Contact', $realistic['contact'] ],
	[ 'features-text', 'Text', require __DIR__ . '/features/text.php' ],
	[ 'features-media', 'Media', require __DIR__ . '/features/media.php' ],
	[ 'features-interactive', 'Interactive', require __DIR__ . '/features/interactive.php' ],
	[ 'features-layout', 'Layout', require __DIR__ . '/features/layout.php' ],
	[ 'features-styling', 'Styling', require __DIR__ . '/features/styling.php' ],
	[ 'features-wordpress-widgets', 'WordPress widgets', require __DIR__ . '/features/wordpress-widgets.php' ],
	[ 'features-elementor-4-elements', 'Elementor 4 elements', require __DIR__ . '/features/elementor-4-elements.php' ],
	[ 'features-elementor-4-design', 'Elementor 4 design', require __DIR__ . '/features/elementor-4-design.php' ],
	[ 'features-link-page', 'Link page', require __DIR__ . '/features/link-page.php' ],
] as [ $slug, $title, $create ] ) {
	wpn_reset_ids( $slug );
	$elements = $create();
	$problems = array_merge( $problems, wpn_setting_problems( $slug, $elements ) );
	wpn_count_elements( $elements, $used );
	$pages[ $slug ] = [ 'title' => $title, 'elements' => $elements ];
}
if ( $problems ) {
	WP_CLI::error( "Settings:\n" . implode( "\n", array_unique( $problems ) ) );
}
wpn_check_coverage( $used );

WP_CLI::log( 'Pages:' );
$page_ids = [];
foreach ( $pages as $slug => $page ) {
	$page_ids[ $slug ] = wpn_elementor_page( $slug, $page['title'], $page['elements'] );
}
foreach ( [
	[ 'features-draft', 'Unfinished page', 'draft', 'Quillberry tart, not on sale yet.' ],
	[ 'features-private', 'Staff notes', 'private', 'The spare key is behind the marrowgrain flour.' ],
] as [ $slug, $title, $status, $text ] ) {
	wpn_reset_ids( $slug );
	wpn_elementor_page( $slug, $title, [ f_feature( $title, [ f_text( "<p>$text</p>" ) ] ) ], $status );
}
update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $page_ids['home'] );
wpn_page_menu( $GLOBALS['wpn_menu'], $page_ids );

$plugin->files_manager->clear_cache();
WP_CLI::success( count( $pages ) . ' public pages, a draft and a private page created' );

/**
 * WordPress dates its first post and comment at the time of installation. The
 * post, archive and comment widgets show them, so they get a fixed date.
 */
function wpn_date_default_post( string $date ): void {
	$post = wpn_find_post( 'hello-world', 'post' );
	if ( ! $post ) {
		WP_CLI::error( "WordPress's first post, hello-world, is missing. Delete the site with docker compose down -v, then run setup.sh again." );
	}
	$gmt   = get_gmt_from_date( $date );
	$dated = wp_update_post( [ 'ID' => $post->ID, 'post_date' => $date, 'post_date_gmt' => $gmt, 'edit_date' => true ], true );
	if ( is_wp_error( $dated ) ) {
		WP_CLI::error( 'Post hello-world: ' . $dated->get_error_message() );
	}
	foreach ( get_comments( [ 'post_id' => $post->ID ] ) as $comment ) {
		wp_update_comment( [ 'comment_ID' => $comment->comment_ID, 'comment_date' => $date, 'comment_date_gmt' => $gmt ] );
	}
}

/** A file in the media library. An existing one keeps its ID and URL. */
function wpn_media_file( string $slug, string $title, string $extension, string $contents ): int {
	require_once ABSPATH . 'wp-admin/includes/file.php';
	require_once ABSPATH . 'wp-admin/includes/media.php';
	require_once ABSPATH . 'wp-admin/includes/image.php';

	$existing = wpn_find_post( $slug, 'attachment' );
	if ( $existing ) {
		$id   = wp_update_post( [ 'ID' => $existing->ID, 'post_title' => $title ], true );
		$file = get_attached_file( $existing->ID );
		if ( ! file_exists( $file ) || md5_file( $file ) !== md5( $contents ) ) {
			file_put_contents( $file, $contents );
			wp_update_attachment_metadata( $existing->ID, wp_generate_attachment_metadata( $existing->ID, $file ) );
		}
	} else {
		$tmp = wp_tempnam( "$slug.$extension" );
		file_put_contents( $tmp, $contents );
		$id = media_handle_sideload( [ 'name' => "$slug.$extension", 'tmp_name' => $tmp ], 0, $title, [ 'post_name' => $slug, 'post_date' => '2026-01-05 09:00:00' ] );
	}
	if ( is_wp_error( $id ) ) {
		WP_CLI::error( "File $slug: " . $id->get_error_message() );
	}
	return $id;
}

/** A one-second bell sound as a WAV file. */
function wpn_tone(): string {
	$rate    = 8000;
	$samples = '';
	for ( $i = 0; $i < $rate; $i++ ) {
		$samples .= chr( 128 + (int) round( 90 * exp( -4 * $i / $rate ) * sin( 2 * M_PI * 880 * $i / $rate ) ) );
	}
	$format = pack( 'vvVVvv', 1, 1, $rate, $rate, 1, 8 );
	return 'RIFF' . pack( 'V', 36 + strlen( $samples ) ) . 'WAVEfmt ' . pack( 'V', 16 ) . $format . 'data' . pack( 'V', strlen( $samples ) ) . $samples;
}

/** Fills the menu with the three realistic pages and a submenu of feature pages. */
function wpn_page_menu( int $menu_id, array $page_ids ): void {
	foreach ( wp_get_nav_menu_items( $menu_id ) ?: [] as $item ) {
		wp_delete_post( $item->ID, true );
	}
	$position = 0;
	$add      = static function ( array $item ) use ( $menu_id, &$position ): int {
		return wp_update_nav_menu_item( $menu_id, 0, $item + [ 'menu-item-status' => 'publish', 'menu-item-position' => ++$position ] );
	};
	$parent   = 0;
	foreach ( $page_ids as $slug => $page_id ) {
		if ( 'features-text' === $slug ) {
			$parent = $add( [ 'menu-item-type' => 'custom', 'menu-item-title' => 'Features', 'menu-item-url' => '#' ] );
		}
		$add( [ 'menu-item-type' => 'post_type', 'menu-item-object' => 'page', 'menu-item-object-id' => $page_id, 'menu-item-parent-id' => $parent ] );
	}
	set_theme_mod( 'nav_menu_locations', [ 'menu-1' => $menu_id, 'menu-2' => $menu_id ] );
	WP_CLI::log( "Menu: $position items" );
}

/** Stops if a free widget or element isn't on any page and has no reason in WPN_UNUSED_WIDGETS. */
function wpn_check_coverage( array $used ): void {
	$free = array_merge(
		array_keys( array_filter( Plugin::$instance->widgets_manager->get_widget_types(), static fn( $type ): bool => ! $type instanceof Pro_Widget_Promotion ) ),
		array_keys( Plugin::$instance->elements_manager->get_element_types() )
	);
	$used    = array_map( static fn( string $key ): string => str_replace( 'widget:', '', $key ), array_keys( $used ) );
	$missing = array_diff( $free, $used, array_keys( WPN_UNUSED_WIDGETS ) );
	if ( $missing ) {
		WP_CLI::error( 'Not used on any page: ' . implode( ', ', $missing ) );
	}
	WP_CLI::log( count( array_intersect( $free, $used ) ) . ' of ' . count( $free ) . ' free widgets and elements are used' );
}
