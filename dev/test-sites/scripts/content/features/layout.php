<?php
/** Sections, columns, flex and grid containers, and settings per screen size. */

return static function (): array {
	$block = static fn( string $label, array $settings = [] ): array => f_inner(
		[ f_heading( $label, 'h3', [ 'size' => 'small' ] ) ],
		array_merge( [ 'background_background' => 'classic', 'background_color' => '#E9C46A', 'padding' => f_box( 20, 20, 20, 20 ), 'width' => f_size( 28, '%' ) ], $settings )
	);
	$wide  = [ 'content_width' => 'full', 'flex_gap' => f_gap( 16 ) ];

	return [
		f_feature( 'Row, reversed on phones', [ f_inner( [ $block( 'One' ), $block( 'Two' ), $block( 'Three' ) ], array_merge( $wide, [ 'flex_direction' => 'row', 'flex_direction_mobile' => 'column-reverse', 'flex_justify_content' => 'space-between' ] ) ) ] ),
		f_feature( 'Wrapping, and centered vertically', [ f_inner( [ $block( 'Tall', [ 'min_height' => f_size( 160 ) ] ), $block( 'Short' ), $block( 'Wide', [ 'width' => f_size( 60, '%' ) ] ) ], array_merge( $wide, [ 'flex_direction' => 'row', 'flex_wrap' => 'wrap', 'flex_align_items' => 'center' ] ) ) ] ),
		f_feature( 'Changed order, and one that grows', [ f_inner( [
			$block( 'First in the data', [ '_flex_order' => 'end' ] ),
			$block( 'Second', [ '_flex_size' => 'grow' ] ),
			$block( 'Third', [ '_flex_order' => 'start', '_flex_align_self' => 'flex-end' ] ),
		], array_merge( $wide, [ 'flex_direction' => 'row' ] ) ) ] ),
		f_feature( 'Grid', [ f_inner( [
			$block( 'Spans two', [ 'width' => f_size( 100, '%' ), 'grid_column' => '2', 'grid_column_mobile' => '1' ] ),
			$block( 'B', [ 'width' => f_size( 100, '%' ) ] ),
			$block( 'C', [ 'width' => f_size( 100, '%' ) ] ),
			$block( 'D', [ 'width' => f_size( 100, '%' ) ] ),
			$block( 'E', [ 'width' => f_size( 100, '%' ) ] ),
		], [ 'container_type' => 'grid', 'content_width' => 'full', 'grid_columns_grid' => f_size( 3, 'fr' ), 'grid_columns_grid_tablet' => f_size( 2, 'fr' ), 'grid_columns_grid_mobile' => f_size( 1, 'fr' ), 'grid_rows_grid' => f_size( 2, 'fr' ), 'grid_gaps' => f_gap( 16 ) ] ) ] ),
		f_feature( 'Narrow box inside a full-width one', [ f_text( '<p>The colored background fills the screen, the text stays narrow.</p>' ) ], [ 'content_width' => 'boxed', 'boxed_width' => f_size( 500 ), 'background_background' => 'classic', 'background_color' => '#FFF8EC' ] ),
		c_container( [ f_heading( 'Fills most of the screen, content at the bottom', 'h2' ) ], [ 'min_height' => f_size( 70, 'vh' ), 'flex_direction' => 'column', 'flex_justify_content' => 'flex-end', 'background_background' => 'classic', 'background_color' => '#2A9D8F', 'html_tag' => 'section' ] ),
		f_feature( 'Hidden on some screens', [
			f_text( '<p>Not on phones.</p>', [ 'hide_mobile' => 'hidden-mobile' ] ),
			f_text( '<p>Not on tablets.</p>', [ 'hide_tablet' => 'hidden-tablet' ] ),
			f_text( '<p>Not on desktops.</p>', [ 'hide_desktop' => 'hidden-desktop' ] ),
		] ),
		f_feature( 'Spacing that changes with the screen', [
			f_text( '<p>Different space inside and outside on each screen.</p>', [ '_margin' => f_box( 10, 0, 40, 60 ), '_margin_mobile' => f_box( 0, 0, 10, 0 ), '_padding' => f_box( 30, 30, 30, 30 ), '_padding_tablet' => f_box( 20, 20, 20, 20 ), '_padding_mobile' => f_box( 8, 8, 8, 8 ), '_background_background' => 'classic', '_background_color' => '#FFF8EC' ] ),
		] ),
		f_feature( 'Placed freely', [
			f_text( '<p>Normal text, with a label placed in the corner above it.</p>' ),
			f_heading( 'Corner label', 'h3', [ 'size' => 'small', '_position' => 'absolute', '_element_width' => 'auto', '_offset_orientation_h' => 'end', '_offset_x_end' => f_size( 10 ), '_offset_y' => f_size( 10 ), '_z_index' => 5 ] ),
		], [ 'min_height' => f_size( 180 ), 'overflow' => 'hidden' ] ),
		f_feature( 'Whole container is a link', [ f_text( '<p>Click anywhere in this box.</p>' ) ], [ 'html_tag' => 'a', 'link' => f_link( '/features-text/' ) ] ),
		c_section( [
			c_column( 25, [ f_heading( 'A quarter', 'h3' ) ], [ '_inline_size' => 25 ] ),
			c_column( 50, [
				f_heading( 'Half', 'h3' ),
				c_section( [ c_column( 50, [ f_text( '<p>Inner left</p>' ) ] ), c_column( 50, [ f_text( '<p>Inner right</p>' ) ] ) ], [ 'structure' => '20' ], true ),
			], [ '_inline_size' => 50, '_inline_size_mobile' => 100 ] ),
			c_column( 25, [ f_heading( 'A quarter', 'h3' ) ], [ '_inline_size' => 25 ] ),
		], [ 'structure' => '31', 'gap' => 'wide', 'height' => 'min-height', 'custom_height' => f_size( 260 ), 'content_position' => 'middle', 'reverse_order_mobile' => 'reverse-mobile' ] ),
		c_section( [ c_column( 100, [ f_text( '<p>A full-width section without gaps.</p>' ) ] ) ], [ 'structure' => '10', 'layout' => 'full_width', 'gap' => 'no', 'stretch_section' => 'section-stretched', 'background_background' => 'classic', 'background_color' => '#E9C46A' ] ),
	];
};
