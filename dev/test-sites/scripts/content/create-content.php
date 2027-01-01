<?php
/**
 * Creates made-up test content on one test site. Safe to rerun: content is
 * found by slug (global variables by label) and updated in place. The menu's
 * items are recreated.
 *
 * Run inside a wordpress:cli container:
 *   wp eval-file /scripts/content/create-content.php old --user=admin
 *   wp eval-file /scripts/content/create-content.php new --user=admin
 *
 * The bakery, people and text are invented.
 */

use Elementor\Plugin;

require __DIR__ . '/lib.php';

$site = $args[0] ?? '';
if ( ! in_array( $site, [ 'old', 'new' ], true ) ) {
	WP_CLI::error( 'Pass the site: old or new' );
}
if ( ! class_exists( Plugin::class ) ) {
	WP_CLI::error( 'Elementor is not active' );
}

WP_CLI::log( 'Elementor ' . ELEMENTOR_VERSION . " on the $site site" );

/* ---------- Site-wide colors and fonts (Elementor kit) ---------- */

$kit      = Plugin::$instance->kits_manager->get_active_kit();
$settings = $kit->get_meta( '_elementor_page_settings' );
$settings = is_array( $settings ) ? $settings : [];

$settings['system_colors'] = [
	[ '_id' => 'primary', 'title' => 'Primary', 'color' => '#7A3E1D' ],
	[ '_id' => 'secondary', 'title' => 'Secondary', 'color' => '#E9C46A' ],
	[ '_id' => 'text', 'title' => 'Text', 'color' => '#2B2B2B' ],
	[ '_id' => 'accent', 'title' => 'Accent', 'color' => '#2A9D8F' ],
];
$settings['custom_colors'] = [
	[ '_id' => 'cream', 'title' => 'Cream', 'color' => '#FFF8EC' ],
];
$font = static function ( string $id, string $title, string $family, string $weight ): array {
	return [
		'_id'                    => $id,
		'title'                  => $title,
		'typography_typography'  => 'custom',
		'typography_font_family' => $family,
		'typography_font_weight' => $weight,
	];
};
$settings['system_typography'] = [
	$font( 'primary', 'Primary', 'Playfair Display', '700' ),
	$font( 'secondary', 'Secondary', 'Lato', '600' ),
	$font( 'text', 'Text', 'Lato', '400' ),
	$font( 'accent', 'Accent', 'Lato', '700' ),
];
$kit->save( [ 'settings' => $settings ] );
WP_CLI::log( 'Kit: global colors and fonts set' );

/* ---------- Images ---------- */

$img_loaf    = wpn_image( 'wpn-sample-loaf', 'Sample image: sourdough loaf', [ 122, 62, 29 ], 'A round sourdough loaf on a board' );
$img_counter = wpn_image( 'wpn-sample-counter', 'Sample image: shop counter', [ 42, 157, 143 ], 'The shop counter with pastries' );
$img_oven    = wpn_image( 'wpn-sample-oven', 'Sample image: bread oven', [ 233, 196, 106 ], 'Loaves going into a stone oven' );

$globals_heading = [
	'title_color'           => 'globals/colors?id=primary',
	'typography_typography' => 'globals/typography?id=primary',
];

/* ---------- Page: older format, sections and columns ---------- */

$page_sections = static function () use ( $img_loaf, $globals_heading ): array {
	wpn_reset_ids( 'our-story' );
	return [
		c_section(
			[
				c_column( 50, [
					c_widget( 'heading', [ 'title' => 'Our story', 'header_size' => 'h1', '__globals__' => $globals_heading ] ),
					c_widget( 'text-editor', [ 'editor' => '<p>Juniper Lane Bakery started in 2019 with one oven and a borrowed mixer. We still bake every loaf by hand, starting at four in the morning.</p><p>Everything here is <strong>made-up test content</strong>.</p>' ] ),
					c_widget( 'button', [ 'text' => 'See the menu', 'link' => [ 'url' => '/our-menu/', 'is_external' => '', 'nofollow' => '' ], 'align' => 'left' ] ),
				] ),
				c_column( 50, [
					c_widget( 'image', [ 'image' => c_image_setting( $img_loaf ), 'image_size' => 'large' ] ),
				] ),
			],
			[ 'structure' => '20', 'background_background' => 'classic', '__globals__' => [ 'background_color' => 'globals/colors?id=cream' ] ]
		),
		c_section(
			[
				c_column( 33, [
					c_widget( 'heading', [ 'title' => 'Flour', 'header_size' => 'h3' ] ),
					c_widget( 'text-editor', [ 'editor' => '<p>Stone-ground from a mill two valleys over.</p>' ] ),
				] ),
				c_column( 33, [
					c_widget( 'heading', [ 'title' => 'Water', 'header_size' => 'h3' ] ),
					c_widget( 'text-editor', [ 'editor' => '<p>Filtered, and kept at exactly the right temperature.</p>' ] ),
				] ),
				c_column( 33, [
					c_widget( 'heading', [ 'title' => 'Time', 'header_size' => 'h3' ] ),
					c_widget( 'text-editor', [ 'editor' => '<p>Each dough rests for at least eighteen hours.</p>' ] ),
				] ),
			],
			[ 'structure' => '30' ]
		),
		c_section(
			[
				c_column( 100, [
					c_widget( 'heading', [ 'title' => 'Questions we get asked', 'header_size' => 'h2', 'align' => 'center' ] ),
					c_widget( 'tabs', [
						'tabs' => [
							c_repeater_item( [ 'tab_title' => 'Opening hours', 'tab_content' => '<p>Tuesday to Sunday, 7am to 3pm.</p>' ] ),
							c_repeater_item( [ 'tab_title' => 'Allergies', 'tab_content' => '<p>Our kitchen handles wheat, nuts, eggs and dairy.</p>' ] ),
							c_repeater_item( [ 'tab_title' => 'Orders', 'tab_content' => '<p>Large orders need two days\' notice.</p>' ] ),
						],
					] ),
					c_section(
						[
							c_column( 50, [ c_widget( 'text-editor', [ 'editor' => '<p>An inner section, left column.</p>' ] ) ] ),
							c_column( 50, [ c_widget( 'text-editor', [ 'editor' => '<p>An inner section, right column.</p>' ] ) ] ),
						],
						[ 'structure' => '20' ],
						true
					),
				] ),
			],
			[ 'structure' => '10' ]
		),
	];
};

/* ---------- Page: older format, containers and common widgets ---------- */

$page_containers = static function () use ( $img_counter, $img_oven, $globals_heading ): array {
	wpn_reset_ids( 'our-menu' );
	$padding = [ 'unit' => 'px', 'top' => '60', 'right' => '20', 'bottom' => '60', 'left' => '20', 'isLinked' => false ];
	$tab     = static function ( string $title, string $text ): array {
		return c_container( [ c_widget( 'text-editor', [ 'editor' => "<p>$text</p>" ] ) ], [ '_title' => $title, 'content_width' => 'full' ], true );
	};

	return [
		c_container(
			[
				c_container(
					[
						c_widget( 'heading', [ 'title' => 'Our menu', 'header_size' => 'h1', '__globals__' => $globals_heading ] ),
						c_widget( 'text-editor', [ 'editor' => '<p>Baked fresh each morning. When it\'s gone, it\'s gone.</p>' ] ),
						c_widget( 'icon-list', [
							'icon_list' => [
								c_repeater_item( [ 'text' => 'Country sourdough', 'selected_icon' => [ 'value' => 'fas fa-check', 'library' => 'fa-solid' ] ] ),
								c_repeater_item( [ 'text' => 'Seeded rye', 'selected_icon' => [ 'value' => 'fas fa-check', 'library' => 'fa-solid' ] ] ),
								c_repeater_item( [ 'text' => 'Cardamom buns', 'selected_icon' => [ 'value' => 'fas fa-check', 'library' => 'fa-solid' ], 'link' => [ 'url' => '/cardamom-buns-are-back/', 'is_external' => '', 'nofollow' => '' ] ] ),
							],
						] ),
						c_widget( 'button', [ 'text' => 'Order ahead', 'link' => [ 'url' => 'https://example.com/order', 'is_external' => 'on', 'nofollow' => '' ] ] ),
					],
					[ 'content_width' => 'full', 'flex_direction' => 'column' ],
					true
				),
				c_container(
					[ c_widget( 'image', [ 'image' => c_image_setting( $img_counter ), 'image_size' => 'large', 'caption_source' => 'custom', 'caption' => 'The counter at opening time' ] ) ],
					[ 'content_width' => 'full' ],
					true
				),
			],
			[ 'flex_direction' => 'row', 'padding' => $padding, 'background_background' => 'classic', '__globals__' => [ 'background_color' => 'globals/colors?id=cream' ] ]
		),
		c_container(
			[
				c_widget( 'heading', [ 'title' => 'What we bake each day', 'header_size' => 'h2', 'align' => 'center' ] ),
				c_widget( 'nested-tabs', [
					'tabs' => [
						c_repeater_item( [ 'tab_title' => 'Breads' ] ),
						c_repeater_item( [ 'tab_title' => 'Pastries' ] ),
						c_repeater_item( [ 'tab_title' => 'Drinks' ] ),
					],
				], [
					$tab( 'Breads', 'Sourdough, rye, focaccia and a weekend brioche.' ),
					$tab( 'Pastries', 'Croissants, cardamom buns and a seasonal fruit tart.' ),
					$tab( 'Drinks', 'Filter coffee, black tea and fresh lemonade.' ),
				] ),
				c_widget( 'image', [ 'image' => c_image_setting( $img_oven ), 'image_size' => 'medium_large', 'align' => 'center' ] ),
			],
			[ 'flex_direction' => 'column', 'padding' => $padding ]
		),
	];
};

/* ---------- Page: newer format, Elementor 4 elements ---------- */

$variables = [];
if ( 'new' === $site ) {
	$service = new \Elementor\Modules\Variables\Services\Variables_Service(
		new \Elementor\Modules\Variables\Storage\Variables_Repository( $kit ),
		new \Elementor\Modules\Variables\Services\Batch_Operations\Batch_Processor()
	);
	foreach ( [
		[ 'brand-crust', 'global-color-variable', '#7A3E1D' ],
		[ 'brand-cream', 'global-color-variable', '#FFF8EC' ],
		[ 'heading-font', 'global-font-variable', 'Playfair Display' ],
	] as [ $label, $type, $value ] ) {
		$found = $service->find_by_label_or_id( $label );
		if ( ! $found ) {
			$found = $service->create( [ 'label' => $label, 'type' => $type, 'value' => $value ] )['variable'];
		} elseif ( $found['type'] !== $type ) {
			WP_CLI::error( "Global variable $label: it is a {$found['type']}, but the test content needs a $type. Elementor can't change a variable's type. Rename or delete it in Elementor's Variables Manager, then run setup.sh again." );
		} elseif ( $found['value'] !== $value ) {
			$service->update( $found['id'], [ 'value' => $value ] );
		}
		$variables[ $label ] = $found['id'];
	}
	WP_CLI::log( 'Global variables: ' . implode( ', ', array_keys( $variables ) ) );
}

$page_atomic = static function ( string $seed ) use ( $img_loaf, $variables ): array {
	wpn_reset_ids( $seed );
	$heading_style = [
		'color'       => [ '$$type' => 'global-color-variable', 'value' => $variables['brand-crust'] ],
		'font-family' => [ '$$type' => 'global-font-variable', 'value' => $variables['heading-font'] ],
		'font-size'   => a_size( 48 ),
	];

	return [
		a_element(
			'e-flexbox',
			[ 'tag' => a_string( 'section' ) ],
			[
				a_element(
					'e-div-block',
					[],
					[
						a_element( 'e-heading', [ 'title' => a_text( 'Visit the bakery' ), 'tag' => a_string( 'h1' ) ], [], $heading_style ),
						a_element( 'e-paragraph', [ 'paragraph' => a_text( 'Find us at the end of Juniper Lane, next to the <strong>green bench</strong>. This address is made up.' ) ] ),
						a_element( 'e-button', [ 'text' => a_text( 'Get directions' ), 'link' => a_link( 'https://example.com/map' ) ], [], [
							'background'       => a_background( a_color( '#2A9D8F' ) ),
							'color'            => a_color( '#FFFFFF' ),
							'padding'          => a_size( 16 ),
						] ),
					],
					// Equal halves of the row, at any width. min-width 0 lets the
					// image shrink below its natural width.
					[ 'gap' => a_size( 16 ), 'flex' => a_flex( 1, 1, 0 ), 'min-width' => a_size( 0 ) ]
				),
				a_element( 'e-image', [ 'image' => a_image( $img_loaf ) ], [], [ 'flex' => a_flex( 1, 1, 0 ), 'min-width' => a_size( 0 ) ] ),
			],
			[
				'flex-direction'   => a_string( 'row' ),
				'gap'              => a_size( 40 ),
				'padding'          => a_size( 60 ),
				'background'       => a_background( [ '$$type' => 'global-color-variable', 'value' => $variables['brand-cream'] ] ),
			]
		),
		a_element(
			'e-flexbox',
			[],
			[
				a_element( 'e-heading', [ 'title' => a_text( 'Opening hours' ), 'tag' => a_string( 'h2' ) ] ),
				a_element( 'e-paragraph', [ 'paragraph' => a_text( 'Tuesday to Sunday, 7am to 3pm. Closed on Mondays.' ) ] ),
				a_element( 'e-divider' ),
				a_element( 'e-paragraph', [ 'paragraph' => a_text( 'Call ahead for large orders.' ), 'link' => a_link( '/our-menu/' ) ] ),
			],
			[ 'flex-direction' => a_string( 'column' ), 'padding' => a_size( 40 ) ]
		),
	];
};

/* ---------- Page: both formats on one page ---------- */

$page_mixed = static function () use ( $page_atomic, $globals_heading ): array {
	$atomic = $page_atomic( 'mixed-atomic-part' );
	wpn_reset_ids( 'mixed' );

	return [
		c_container(
			[
				c_widget( 'heading', [ 'title' => 'Catering', 'header_size' => 'h1', '__globals__' => $globals_heading ] ),
				c_widget( 'text-editor', [ 'editor' => '<p>This part uses the older format: a container with classic widgets.</p>' ] ),
				a_element( 'e-paragraph', [ 'paragraph' => a_text( 'This Elementor 4 paragraph sits inside an older-format container.' ) ] ),
			],
			[ 'flex_direction' => 'column' ]
		),
		$atomic[0],
		c_section( [
			c_column( 100, [
				c_widget( 'text-editor', [ 'editor' => '<p>And this part is an older-format section, after the Elementor 4 part.</p>' ] ),
			] ),
		], [ 'structure' => '10' ] ),
	];
};

/* ---------- Pages and posts for each site ---------- */

WP_CLI::log( 'Pages:' );
$home = wpn_elementor_page( 'our-story', 'Our story', $page_sections() );
$menu = wpn_elementor_page( 'our-menu', 'Our menu', $page_containers() );
$extra_pages = [];

if ( 'new' === $site ) {
	$extra_pages[] = wpn_elementor_page( 'visit-us', 'Visit us', $page_atomic( 'visit-us' ) );
	$extra_pages[] = wpn_elementor_page( 'catering', 'Catering', $page_mixed() );
}

wpn_reset_ids( 'seasonal-specials' );
wpn_elementor_page( 'seasonal-specials', 'Seasonal specials', [
	c_container( [
		c_widget( 'heading', [ 'title' => 'Seasonal specials', 'header_size' => 'h1' ] ),
		c_widget( 'text-editor', [ 'editor' => '<p>Not ready yet. This page is a draft.</p>' ] ),
	] ),
], 'draft' );

update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $home );

WP_CLI::log( 'Posts:' );
$buns = wpn_post( 'cardamom-buns-are-back', 'Cardamom buns are back', "<!-- wp:paragraph -->\n<p>After a short break, the cardamom buns return this Saturday.</p>\n<!-- /wp:paragraph -->", '2026-02-14 08:00:00', [ 'News' ] );
wpn_post( 'how-we-feed-our-starter', 'How we feed our starter', "<!-- wp:paragraph -->\n<p>Our starter, Doughvid, gets fed twice a day with equal parts flour and water.</p>\n<!-- /wp:paragraph -->\n\n<!-- wp:heading -->\n<h2 class=\"wp-block-heading\">Why it matters</h2>\n<!-- /wp:heading -->\n\n<!-- wp:list -->\n<ul class=\"wp-block-list\"><!-- wp:list-item -->\n<li>Flavor</li>\n<!-- /wp:list-item --><!-- wp:list-item -->\n<li>Rise</li>\n<!-- /wp:list-item --></ul>\n<!-- /wp:list -->", '2026-03-02 08:00:00', [ 'Baking' ] );
wpn_post( 'closed-for-the-holidays', 'Closed for the holidays', "<!-- wp:paragraph -->\n<p>We close from 24 December to 2 January.</p>\n<!-- /wp:paragraph -->", '2026-12-01 08:00:00', [ 'News' ] );
wpn_post( 'new-rye-recipe', 'A new rye recipe', "<!-- wp:paragraph -->\n<p>Draft: notes on the new rye.</p>\n<!-- /wp:paragraph -->", '2026-12-20 08:00:00', [ 'Baking' ], 'draft' );

wpn_special_items( $menu, $img_oven );

/* ---------- Menu ---------- */

$menu_name = 'Main menu';
$menu_obj  = wp_get_nav_menu_object( $menu_name );
$menu_id   = $menu_obj ? $menu_obj->term_id : wp_create_nav_menu( $menu_name );
// Not wp_get_nav_menu_items(), which leaves out items whose page is in the trash.
foreach ( get_objects_in_term( $menu_id, 'nav_menu' ) as $item_id ) {
	wp_delete_post( (int) $item_id, true );
}
$position = 0;
foreach ( array_merge( [ $home, $menu ], $extra_pages ) as $page_id ) {
	wp_update_nav_menu_item( $menu_id, 0, [
		'menu-item-object-id' => $page_id,
		'menu-item-object'    => 'page',
		'menu-item-type'      => 'post_type',
		'menu-item-status'    => 'publish',
		'menu-item-position'  => ++$position,
	] );
}
wp_update_nav_menu_item( $menu_id, 0, [
	'menu-item-object-id' => wpn_category( 'News' ),
	'menu-item-object'    => 'category',
	'menu-item-type'      => 'taxonomy',
	'menu-item-status'    => 'publish',
	'menu-item-position'  => ++$position,
] );
wp_update_nav_menu_item( $menu_id, 0, [
	'menu-item-title'    => 'Order online',
	'menu-item-url'      => 'https://example.com/order',
	'menu-item-type'     => 'custom',
	'menu-item-status'   => 'publish',
	'menu-item-position' => ++$position,
] );
$locations           = get_theme_mod( 'nav_menu_locations', [] );
$locations['menu-1'] = $menu_id;
set_theme_mod( 'nav_menu_locations', $locations );
WP_CLI::log( "Menu: $position items in the header" );

/* ---------- Yoast SEO titles and descriptions ---------- */

if ( 'new' === $site ) {
	// The other pages and posts keep Yoast's defaults.
	wpn_yoast( $home, 'Handmade bread on Juniper Lane', 'A small made-up bakery that bakes every loaf by hand.' );
	wpn_yoast( $menu, '%%title%% %%sep%% Bread, buns and coffee', 'Sourdough, rye and cardamom buns, baked fresh each morning.' );
	wpn_yoast( $buns, 'Cardamom buns: back this Saturday', '%%excerpt%%' );
	WP_CLI::log( 'Yoast SEO: custom titles and descriptions on 3 items' );
}

Plugin::$instance->files_manager->clear_cache();
WP_CLI::success( "Content created on the $site site" );
