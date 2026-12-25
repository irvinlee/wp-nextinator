<?php
/** Widgets that move, open or count in the older format. */

return static function (): array {
	$loaf  = $GLOBALS['wpn_images']['wpn-sample-loaf'];
	$items = static fn(): array => [
		c_repeater_item( [ 'tab_title' => 'Flour', 'tab_content' => '<p>Milled <strong>two valleys</strong> over.</p>' ] ),
		c_repeater_item( [ 'tab_title' => 'Water', 'tab_content' => '<ul><li>Filtered</li><li>Cool</li></ul>' ] ),
		c_repeater_item( [ 'tab_title' => 'Salt', 'tab_content' => '<p>Just enough. <a href="/">Ask us</a>.</p>' ] ),
	];
	$panel = static fn( string $title, array $children ): array => f_inner( $children, [ '_title' => $title, 'flex_direction' => 'column' ] );

	return [
		f_feature( 'Tabs', [
			c_widget( 'tabs', [ 'tabs' => $items() ] ),
			c_widget( 'tabs', [ 'tabs' => $items(), 'type' => 'vertical' ] ),
		] ),
		f_feature( 'Accordion', [
			c_widget( 'accordion', [ 'tabs' => $items(), 'faq_schema' => 'yes', 'title_html_tag' => 'h3' ] ),
			c_widget( 'accordion', [ 'tabs' => $items(), 'selected_icon' => f_icon( 'chevron-down' ), 'selected_active_icon' => f_icon( 'chevron-up' ), 'icon_align' => 'right', 'title_background' => '#FFF8EC' ] ),
		] ),
		f_feature( 'Toggle', [ c_widget( 'toggle', [ 'tabs' => $items() ] ) ] ),
		f_feature( 'Tabs that hold other widgets', [
			c_widget( 'nested-tabs', [
				'tabs'           => [ c_repeater_item( [ 'tab_title' => 'Picture', 'tab_icon' => f_icon( 'image' ) ] ), c_repeater_item( [ 'tab_title' => 'Buttons' ] ), c_repeater_item( [ 'tab_title' => 'Tabs again' ] ) ],
				'tabs_direction' => 'inline-start',
			], [
				$panel( 'Picture', [ c_widget( 'image', [ 'image' => c_image_setting( $loaf ), 'image_size' => 'medium' ] ), f_text( '<p>Text under a picture.</p>' ) ] ),
				$panel( 'Buttons', [ c_widget( 'button', [ 'text' => 'First', 'link' => f_link( '#' ) ] ), c_widget( 'button', [ 'text' => 'Second', 'link' => f_link( '#' ) ] ) ] ),
				$panel( 'Tabs again', [ c_widget( 'nested-tabs', [
					'tabs' => [ c_repeater_item( [ 'tab_title' => 'Inside A' ] ), c_repeater_item( [ 'tab_title' => 'Inside B' ] ) ],
				], [
					$panel( 'Inside A', [ f_text( '<p>Tabs inside tabs, part A.</p>' ) ] ),
					$panel( 'Inside B', [ f_text( '<p>Tabs inside tabs, part B.</p>' ) ] ),
				] ) ] ),
			] ),
		] ),
		f_feature( 'Accordion that holds other widgets', [
			c_widget( 'nested-accordion', [
				'items'              => [ c_repeater_item( [ 'item_title' => 'What is in the box?' ] ), c_repeater_item( [ 'item_title' => 'How do I store it?' ] ) ],
				'default_state'      => 'all_collapsed',
				'max_items_expended' => 'multiple',
				'title_tag'          => 'h3',
			], [
				$panel( 'What is in the box?', [ c_widget( 'icon-list', [ 'icon_list' => [ c_repeater_item( [ 'text' => 'One loaf', 'selected_icon' => f_icon( 'check' ) ] ), c_repeater_item( [ 'text' => 'Four buns', 'selected_icon' => f_icon( 'check' ) ] ) ] ] ) ] ),
				$panel( 'How do I store it?', [ f_text( '<p>In paper, for up to three days.</p>' ) ] ),
			] ),
		] ),
		f_row( 'Counters', [
			c_widget( 'counter', [ 'starting_number' => 0, 'ending_number' => 12500, 'thousand_separator' => 'yes', 'title' => 'Loaves a year' ] ),
			c_widget( 'counter', [ 'starting_number' => 10, 'ending_number' => 98, 'suffix' => '%', 'duration' => 1000, 'title' => 'Come back' ] ),
		] ),
		f_feature( 'Progress bars', [
			c_widget( 'progress', [ 'title' => 'Sourdough', 'percent' => f_size( 80, '%' ), 'inner_text' => 'Nearly sold out' ] ),
			c_widget( 'progress', [ 'title' => 'Rye', 'percent' => f_size( 35, '%' ), 'progress_type' => 'warning', 'inner_text' => 'Plenty left', 'display_percentage' => 'hide' ] ),
		] ),
		f_row( 'Ratings', [
			c_widget( 'rating', [ 'rating_scale' => f_size( 5 ), 'rating_value' => 3.7 ] ),
			c_widget( 'star-rating', [ 'rating_scale' => '10', 'rating' => 7.5, 'title' => 'Crust' ] ),
			c_widget( 'star-rating', [ 'rating' => 4, 'star_style' => 'star_unicode', 'title' => 'Crumb' ] ),
		] ),
		f_row( 'Testimonials', [
			c_widget( 'testimonial', [ 'testimonial_content' => 'The rye is worth the walk.', 'testimonial_image' => c_image_setting( $loaf ), 'testimonial_name' => 'Pim Alder', 'testimonial_job' => 'Neighbor', 'testimonial_image_position' => 'aside' ] ),
			c_widget( 'testimonial', [ 'testimonial_content' => 'I came for coffee and left with six buns.', 'testimonial_name' => 'Noor Finch', 'testimonial_job' => 'Teacher', 'link' => f_link( 'https://example.com/' ), 'testimonial_alignment' => 'start' ] ),
		] ),
	];
};
