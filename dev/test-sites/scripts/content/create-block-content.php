<?php
/**
 * Creates made-up test content on the block theme site. Safe to rerun:
 * content is found by slug and updated in place.
 *
 * Run inside the block site's wordpress:cli container:
 *   wp eval-file /scripts/content/create-block-content.php --user=admin
 *
 * The bakery, people and text are invented.
 */

require __DIR__ . '/lib.php';

if ( ! wp_is_block_theme() ) {
	WP_CLI::error( 'The active theme is not a block theme' );
}

/* ---------- Images ---------- */

$img_loaf     = wpn_image( 'wpn-sample-loaf', 'Sample image: sourdough loaf', [ 122, 62, 29 ], 'A round sourdough loaf on a board' );
$img_oven     = wpn_image( 'wpn-sample-oven', 'Sample image: bread oven', [ 233, 196, 106 ], 'Loaves going into a stone oven' );
$img_loaf_url = wp_get_attachment_image_url( $img_loaf, 'large' );
$img_oven_url = wp_get_attachment_image_url( $img_oven, 'large' );

/* ---------- Styles ---------- */

WP_CLI::log( 'Styles:' );
wpn_global_styles(
	[
		'color' => [
			'palette' => [
				'custom' => [
					[ 'slug' => 'custom-crust', 'name' => 'Crust', 'color' => '#7A3E1D' ],
					[ 'slug' => 'custom-cream', 'name' => 'Cream', 'color' => '#FFF8EC' ],
				],
			],
		],
	],
	[
		'color'    => [ 'background' => 'var:preset|color|custom-cream' ],
		'elements' => [
			'heading' => [ 'color' => [ 'text' => 'var:preset|color|custom-crust' ] ],
			'button'  => [ 'border' => [ 'radius' => '6px' ] ],
		],
	]
);

/* ---------- Reusable block ---------- */

WP_CLI::log( 'Reusable block:' );
$hours = wpn_block_post( 'wp_block', 'opening-hours', 'Opening hours', <<<HTML
<!-- wp:group {"layout":{"type":"constrained"}} -->
<div class="wp-block-group"><!-- wp:heading {"level":3} -->
<h3 class="wp-block-heading">Opening hours</h3>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>Tuesday to Sunday, 7am to 3pm. Closed on Mondays.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->
HTML );

/* ---------- Pages ---------- */

WP_CLI::log( 'Pages:' );
$home = wpn_block_post( 'page', 'welcome', 'Welcome', <<<HTML
<!-- wp:group {"align":"wide","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignwide"><!-- wp:columns {"verticalAlignment":"center","align":"wide"} -->
<div class="wp-block-columns alignwide are-vertically-aligned-center"><!-- wp:column {"verticalAlignment":"center","width":"60%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:60%"><!-- wp:heading -->
<h2 class="wp-block-heading">Bread worth getting up for</h2>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p>We bake every loaf by hand. This is <strong>made-up test content</strong>.</p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/our-bread/">See our bread</a></div>
<!-- /wp:button -->

<!-- wp:button {"className":"is-style-outline"} -->
<div class="wp-block-button is-style-outline"><a class="wp-block-button__link wp-element-button" href="https://example.com/order">Order ahead</a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons --></div>
<!-- /wp:column -->

<!-- wp:column {"verticalAlignment":"center","width":"40%"} -->
<div class="wp-block-column is-vertically-aligned-center" style="flex-basis:40%"><!-- wp:image {"id":$img_loaf,"sizeSlug":"large","linkDestination":"none"} -->
<figure class="wp-block-image size-large"><img src="$img_loaf_url" alt="A round sourdough loaf on a board" class="wp-image-$img_loaf"/><figcaption class="wp-element-caption">Our country sourdough</figcaption></figure>
<!-- /wp:image --></div>
<!-- /wp:column --></div>
<!-- /wp:columns --></div>
<!-- /wp:group -->

<!-- wp:block {"ref":$hours} /-->
HTML );

$bread = wpn_block_post( 'page', 'our-bread', 'Our bread', <<<HTML
<!-- wp:media-text {"mediaId":$img_oven,"mediaType":"image"} -->
<div class="wp-block-media-text is-stacked-on-mobile"><figure class="wp-block-media-text__media"><img src="$img_oven_url" alt="Loaves going into a stone oven" class="wp-image-$img_oven size-full"/></figure><div class="wp-block-media-text__content"><!-- wp:paragraph -->
<p>Everything goes into the stone oven before sunrise.</p>
<!-- /wp:paragraph --></div></div>
<!-- /wp:media-text -->

<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li>Sourdough<!-- wp:list -->
<ul class="wp-block-list"><!-- wp:list-item -->
<li>Country</li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Seeded rye</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list --></li>
<!-- /wp:list-item -->

<!-- wp:list-item -->
<li>Focaccia</li>
<!-- /wp:list-item --></ul>
<!-- /wp:list -->

<!-- wp:quote -->
<blockquote class="wp-block-quote"><!-- wp:paragraph -->
<p>The rye is worth the walk.</p>
<!-- /wp:paragraph --><cite>An invented customer</cite></blockquote>
<!-- /wp:quote -->

<!-- wp:block {"ref":$hours} /-->
HTML );

wpn_block_post( 'page', 'winter-menu', 'Winter menu', <<<HTML
<!-- wp:paragraph -->
<p>Not ready yet. This page is a draft.</p>
<!-- /wp:paragraph -->
HTML, [ 'post_status' => 'draft' ] );

update_option( 'show_on_front', 'page' );
update_option( 'page_on_front', $home );

WP_CLI::log( 'Posts:' );
wpn_post( 'cardamom-buns-are-back', 'Cardamom buns are back', "<!-- wp:paragraph -->\n<p>After a short break, the cardamom buns return this Saturday.</p>\n<!-- /wp:paragraph -->", '2026-02-14 08:00:00', [ 'News' ] );

wpn_special_items( $bread, $img_oven );

/* ---------- Navigation, header and footer ---------- */

WP_CLI::log( 'Navigation, header and footer:' );
$home_url   = get_permalink( $home );
$bread_url  = get_permalink( $bread );
$navigation = wpn_block_post( 'wp_navigation', 'main-navigation', 'Main navigation', <<<HTML
<!-- wp:navigation-link {"label":"Welcome","type":"page","id":$home,"url":"$home_url","kind":"post-type"} /-->

<!-- wp:navigation-link {"label":"Our bread","type":"page","id":$bread,"url":"$bread_url","kind":"post-type"} /-->

<!-- wp:navigation-link {"label":"Order online","url":"https://example.com/order","kind":"custom"} /-->
HTML );

wpn_template_part( 'header', 'header', 'Header', <<<HTML
<!-- wp:group {"align":"full","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull"><!-- wp:group {"align":"wide","layout":{"type":"flex","justifyContent":"space-between"}} -->
<div class="wp-block-group alignwide"><!-- wp:site-title {"level":0} /-->

<!-- wp:navigation {"ref":$navigation} /--></div>
<!-- /wp:group --></div>
<!-- /wp:group -->
HTML );

wpn_template_part( 'footer', 'footer', 'Footer', <<<HTML
<!-- wp:group {"align":"full","layout":{"type":"constrained"}} -->
<div class="wp-block-group alignfull"><!-- wp:paragraph {"align":"center"} -->
<p class="has-text-align-center">Juniper Lane Bakery. A made-up shop for testing.</p>
<!-- /wp:paragraph --></div>
<!-- /wp:group -->
HTML );

WP_CLI::success( 'Content created on the block site' );
