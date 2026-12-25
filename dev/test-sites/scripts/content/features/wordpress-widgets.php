<?php
/** WordPress's own widgets, used inside Elementor. */

return static function (): array {
	[ $loaf, $counter, $oven ] = array_values( $GLOBALS['wpn_images'] );
	$image                     = wp_get_attachment_image_src( $loaf, 'medium' );
	$settings                  = [
		'pages'           => [ 'title' => 'Pages', 'sortby' => 'post_title', 'exclude' => '' ],
		'calendar'        => [ 'title' => 'Calendar' ],
		'archives'        => [ 'title' => 'Archives', 'count' => 1, 'dropdown' => 0 ],
		'media_audio'     => [ 'title' => 'Audio', 'attachment_id' => $GLOBALS['wpn_audio'], 'url' => wp_get_attachment_url( $GLOBALS['wpn_audio'] ), 'preload' => 'none' ],
		'media_image'     => [ 'title' => 'Image', 'attachment_id' => $loaf, 'url' => $image[0], 'width' => $image[1], 'height' => $image[2], 'size' => 'medium', 'alt' => 'A round loaf' ],
		'media_gallery'   => [ 'title' => 'Gallery', 'ids' => [ $loaf, $counter, $oven ], 'columns' => 3, 'size' => 'thumbnail', 'link_type' => 'none' ],
		'media_video'     => [ 'title' => 'Video', 'attachment_id' => $GLOBALS['wpn_video'], 'url' => wp_get_attachment_url( $GLOBALS['wpn_video'] ), 'preload' => 'metadata' ],
		'meta'            => [ 'title' => 'Meta' ],
		'search'          => [ 'title' => 'Search' ],
		'text'            => [ 'title' => 'Text', 'text' => 'Text in a <strong>widget</strong>.', 'filter' => true, 'visual' => true ],
		'categories'      => [ 'title' => 'Categories', 'count' => 1, 'hierarchical' => 1, 'dropdown' => 0 ],
		'recent-posts'    => [ 'title' => 'Recent posts', 'number' => 3, 'show_date' => true ],
		'recent-comments' => [ 'title' => 'Recent comments', 'number' => 3 ],
		'tag_cloud'       => [ 'title' => 'Tags', 'taxonomy' => 'post_tag', 'count' => 0 ],
		'nav_menu'        => [ 'title' => 'Menu', 'nav_menu' => $GLOBALS['wpn_menu'] ],
		'custom_html'     => [ 'title' => 'HTML', 'content' => '<p>Custom <mark>HTML</mark>.</p>' ],
		'block'           => [ 'content' => "<!-- wp:paragraph -->\n<p>A block in a widget.</p>\n<!-- /wp:paragraph -->" ],
	];

	$widgets = [];
	foreach ( $settings as $name => $values ) {
		$widgets[] = f_feature( "WordPress widget: $name", [ c_widget( "wp-widget-$name", [ 'wp' => $values ] ) ] );
	}
	return $widgets;
};
