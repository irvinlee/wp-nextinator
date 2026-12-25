<?php
/** Three pages that mix many features, the way a small business site does. */

return static function (): array {
	[ $loaf, $counter, $oven, $rye, $buns ] = array_values( $GLOBALS['wpn_images'] );

	$white   = [ 'title_color' => '#FFFFFF' ];
	$service = static fn( string $icon, string $title, string $text ): array => f_inner(
		[ c_widget( 'icon-box', [ 'selected_icon' => f_icon( $icon ), 'view' => 'stacked', 'title_text' => $title, 'description_text' => $text, '__globals__' => [ 'primary_color' => 'globals/colors?id=accent' ] ] ) ],
		[ 'background_background' => 'classic', 'background_color' => '#FFFFFF', 'border_radius' => f_box( 16, 16, 16, 16 ), 'padding' => f_box( 30, 24, 30, 24 ), 'box_shadow_box_shadow_type' => 'yes', 'box_shadow_box_shadow' => f_shadow( 0, 8, 24, 0, 'rgba(0,0,0,0.08)' ) ]
	);
	$hero    = static fn( int $image, string $title, string $text, array $more ): array => c_container(
		array_merge( [ f_heading( $title, 'h1', $white + [ 'align' => 'center', '_animation' => 'fadeInUp' ] ), f_text( "<p style=\"text-align: center\">$text</p>", [ 'text_color' => '#FFFFFF' ] ) ], $more ),
		[ 'min_height' => f_size( 80, 'vh' ), 'min_height_mobile' => f_size( 60, 'vh' ), 'flex_direction' => 'column', 'flex_justify_content' => 'center', 'flex_align_items' => 'center', 'background_background' => 'classic', 'background_image' => c_image_setting( $image ), 'background_size' => 'cover', 'background_position' => 'center center', 'background_overlay_background' => 'gradient', 'background_overlay_color' => '#2B2B2B', 'background_overlay_color_b' => '#7A3E1D', 'background_overlay_opacity' => f_size( 0.7 ), 'shape_divider_bottom' => 'curve', 'shape_divider_bottom_color' => '#FFF8EC' ]
	);
	$cream   = [ 'background_background' => 'classic', '__globals__' => [ 'background_color' => 'globals/colors?id=cream' ], 'padding' => f_box( 80, 20, 80, 20 ), 'padding_mobile' => f_box( 40, 16, 40, 16 ), 'flex_direction' => 'column' ];
	$grid    = [ 'container_type' => 'grid', 'content_width' => 'full', 'grid_columns_grid' => f_size( 3, 'fr' ), 'grid_columns_grid_tablet' => f_size( 2, 'fr' ), 'grid_columns_grid_mobile' => f_size( 1, 'fr' ), 'grid_rows_grid' => f_size( 1, 'fr' ), 'grid_gaps' => f_gap( 24 ) ];

	return [
		'home'     => static fn(): array => [
			$hero( $oven, 'Bread worth getting up for', 'Baked by hand on Juniper Lane since 2019.', [ c_widget( 'button', [ 'text' => 'See what we do', 'size' => 'lg', 'link' => f_link( '/services/' ), 'hover_animation' => 'grow', 'selected_icon' => f_icon( 'arrow-right' ), 'icon_align' => 'row-reverse' ] ) ] ),
			c_container( [
				f_heading( 'Three reasons to visit', 'h2', [ 'align' => 'center' ] ),
				f_inner( [ $service( 'seedling', 'Local flour', 'From a mill two valleys over.' ), $service( 'clock', 'Slow dough', 'Eighteen hours of rest.' ), $service( 'mug-hot', 'Good coffee', 'Filter only, always fresh.' ) ], $grid ),
			], $cream ),
			c_container( [
				f_inner( [ c_widget( 'image', [ 'image' => c_image_setting( $counter ), 'image_size' => 'large', 'image_border_radius' => f_box( 16, 16, 16, 16 ) ] ) ], [ 'width' => f_size( 50, '%' ) ] ),
				f_inner( [
					f_heading( 'A small shop with a big oven' ),
					f_text( '<p>We make four hundred loaves a day and sell nearly all of them before noon.</p>' ),
					c_widget( 'counter', [ 'ending_number' => 400, 'title' => 'Loaves a day' ] ),
				], [ 'width' => f_size( 50, '%' ), 'flex_direction' => 'column', 'flex_justify_content' => 'center' ] ),
			], [ 'flex_direction' => 'row', 'flex_direction_mobile' => 'column-reverse', 'flex_gap' => f_gap( 40 ), 'padding' => f_box( 80, 20, 80, 20 ) ] ),
			c_container( [
				f_heading( 'What people say', 'h2', [ 'align' => 'center' ] ),
				c_widget( 'testimonial', [ 'testimonial_content' => 'The rye is worth the walk.', 'testimonial_image' => c_image_setting( $rye ), 'testimonial_name' => 'Pim Alder', 'testimonial_job' => 'Neighbor' ] ),
				c_widget( 'image-carousel', [ 'carousel_name' => 'Our breads', 'carousel' => f_gallery( [ $loaf, $rye, $buns ] ), 'thumbnail_size' => 'medium', 'slides_to_show' => '2', 'slides_to_show_mobile' => '1', 'autoplay' => 'no' ] ),
			], $cream ),
		],
		'services' => static fn(): array => [
			$hero( $buns, 'What we do', 'From one bun to a whole wedding.', [] ),
			c_section( [
				c_column( 50, [ f_heading( 'Catering' ), f_text( '<p>For ten to two hundred people.</p><ul><li>Bread baskets</li><li>Sandwiches</li><li>Cakes</li></ul>' ), c_widget( 'button', [ 'text' => 'Ask for a price', 'link' => f_link( '/contact/' ) ] ) ], [ '_inline_size' => 50 ] ),
				c_column( 50, [ c_widget( 'image', [ 'image' => c_image_setting( $rye ), 'image_size' => 'large' ] ) ], [ '_inline_size' => 50 ] ),
			], [ 'structure' => '20', 'gap' => 'wide', 'content_position' => 'middle', 'padding' => f_box( 60, 0, 60, 0 ) ] ),
			c_container( [
				f_heading( 'Our classes', 'h2', [ 'align' => 'center' ] ),
				c_widget( 'nested-tabs', [ 'tabs' => [ c_repeater_item( [ 'tab_title' => 'Beginners' ] ), c_repeater_item( [ 'tab_title' => 'Rye' ] ) ] ], [
					f_inner( [ f_text( '<p>Your first sourdough, in one morning.</p>' ), c_widget( 'progress', [ 'title' => 'Places taken', 'percent' => f_size( 70, '%' ), 'inner_text' => '7 of 10' ] ) ], [ '_title' => 'Beginners', 'flex_direction' => 'column' ] ),
					f_inner( [ f_text( '<p>Two evenings of dark bread.</p>' ), c_widget( 'progress', [ 'title' => 'Places taken', 'percent' => f_size( 20, '%' ), 'inner_text' => '2 of 10' ] ) ], [ '_title' => 'Rye', 'flex_direction' => 'column' ] ),
				] ),
			], $cream ),
			a_feature( 'Made with Elementor 4', [ a_paragraph( 'Newer sections often get added to older pages, like this one.' ), a_element( 'e-button', [ 'text' => a_text( 'Get in touch' ), 'link' => a_link( '/contact/' ) ], [], [ 'background' => a_background( a_color( '#2A9D8F' ) ), 'color' => a_color( '#FFFFFF' ), 'padding' => a_size( 16 ), 'border-radius' => a_size( 8 ) ] ) ] ),
		],
		'contact'  => static fn(): array => [
			c_container( [
				f_inner( [
					f_heading( 'Come and see us', 'h1' ),
					c_widget( 'icon-list', [ 'icon_list' => [
						c_repeater_item( [ 'text' => '1 Juniper Lane', 'selected_icon' => f_icon( 'map-marker-alt' ) ] ),
						c_repeater_item( [ 'text' => '555 0100', 'selected_icon' => f_icon( 'phone' ), 'link' => f_link( 'tel:5550100' ) ] ),
						c_repeater_item( [ 'text' => 'hello@example.com', 'selected_icon' => f_icon( 'envelope' ), 'link' => f_link( 'mailto:hello@example.com' ) ] ),
					] ] ),
					f_text( '<table><tbody><tr><td>Tuesday to Friday</td><td>7:00 to 15:00</td></tr><tr><td>Weekend</td><td>8:00 to 13:00</td></tr></tbody></table>' ),
					c_widget( 'social-icons', [ 'social_icon_list' => [ c_repeater_item( [ 'social_icon' => f_icon( 'instagram', 'fa-brands' ), 'link' => f_link( 'https://example.com/instagram', true ) ] ) ] ] ),
				], [ 'width' => f_size( 45, '%' ), 'flex_direction' => 'column' ] ),
				f_inner( [ c_widget( 'google_maps', [ 'address' => 'London Eye, London, United Kingdom', 'height' => f_size( 420 ) ] ) ], [ 'width' => f_size( 55, '%' ) ] ),
			], [ 'flex_direction' => 'row', 'padding' => f_box( 60, 20, 60, 20 ) ] ),
			c_container( [
				f_heading( 'Before you ask', 'h2' ),
				c_widget( 'accordion', [ 'tabs' => [
					c_repeater_item( [ 'tab_title' => 'Do you deliver?', 'tab_content' => '<p>Within five streets.</p>' ] ),
					c_repeater_item( [ 'tab_title' => 'Is there parking?', 'tab_content' => '<p>For bicycles.</p>' ] ),
				] ] ),
			], $cream ),
		],
	];
};
