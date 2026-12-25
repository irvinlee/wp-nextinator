<?php
/** Backgrounds, borders, shadows, shapes, hover styles and movement. */

return static function (): array {
	[ $loaf, $counter, $oven ] = array_values( $GLOBALS['wpn_images'] );
	$video                     = $GLOBALS['wpn_video'];
	$tall                      = [ 'min_height' => f_size( 240 ), 'flex_justify_content' => 'center' ];
	$text                      = static fn( string $words ): array => f_text( "<p>$words</p>" );
	$moving                    = array_map(
		static fn( string $animation ): array => f_text( "<p>Appears with $animation.</p>", [ '_animation' => $animation, '_animation_delay' => 100 ] ),
		[ 'fadeIn', 'slideInLeft', 'zoomIn', 'bounceInUp' ]
	);

	return [
		f_feature( 'Gradient background', [ $text( 'Diagonal.' ) ], $tall + [ 'background_background' => 'gradient', 'background_color' => '#E9C46A', 'background_color_b' => '#E76F51', 'background_color_stop' => f_size( 20, '%' ), 'background_color_b_stop' => f_size( 80, '%' ), 'background_gradient_angle' => f_size( 135, 'deg' ) ] ),
		f_feature( 'Round gradient', [ $text( 'From the top left.' ) ], $tall + [ 'background_background' => 'gradient', 'background_color' => '#FFF8EC', 'background_color_b' => '#2A9D8F', 'background_gradient_type' => 'radial', 'background_gradient_position' => 'top left' ] ),
		f_feature( 'Image under a color', [ f_heading( 'Readable on a picture', 'h3', [ 'title_color' => '#FFFFFF' ] ) ], $tall + [ 'background_background' => 'classic', 'background_image' => c_image_setting( $oven ), 'background_position' => 'center center', 'background_repeat' => 'no-repeat', 'background_size' => 'cover', 'background_attachment' => 'fixed', 'background_overlay_background' => 'classic', 'background_overlay_color' => '#2B2B2B', 'background_overlay_opacity' => f_size( 0.6 ) ] ),
		f_feature( 'Repeated image', [ $text( 'Small tiles.' ) ], $tall + [ 'background_background' => 'classic', 'background_image' => c_image_setting( $loaf ), 'background_repeat' => 'repeat', 'background_size' => 'initial', 'background_bg_width' => f_size( 120 ) ] ),
		f_feature( 'Slideshow background', [ $text( 'Pictures change behind this.' ) ], $tall + [ 'background_background' => 'slideshow', 'background_slideshow_gallery' => f_gallery( [ $loaf, $counter, $oven ] ), 'background_slideshow_slide_duration' => 4000, 'background_slideshow_ken_burns' => 'yes' ] ),
		f_feature( 'Video background', [ $text( 'A video plays behind this.' ) ], $tall + [ 'background_background' => 'video', 'background_video_link' => wp_get_attachment_url( $video ), 'background_video_fallback' => c_image_setting( $oven ) ] ),
		f_feature( 'Shaped edges', [ $text( 'Waves above, a mountain below.' ) ], $tall + [ 'background_background' => 'classic', 'background_color' => '#2A9D8F', 'shape_divider_top' => 'waves', 'shape_divider_top_color' => '#FFFFFF', 'shape_divider_top_height' => f_size( 60 ), 'shape_divider_bottom' => 'mountains', 'shape_divider_bottom_color' => '#FFF8EC', 'shape_divider_bottom_height' => f_size( 80 ), 'shape_divider_bottom_flip' => 'yes' ] ),
		f_feature( 'Border and shadow, changing on hover', [ $text( 'Point at this box.' ) ], [
			'border_border'               => 'solid',
			'border_width'                => f_box( 1, 8, 1, 8 ),
			'border_color'                => '#7A3E1D',
			'border_radius'               => f_box( 0, 40, 0, 40 ),
			'box_shadow_box_shadow_type'  => 'yes',
			'box_shadow_box_shadow'       => f_shadow( 0, 8, 20, 0, 'rgba(0,0,0,0.2)' ),
			'background_hover_background' => 'classic',
			'background_hover_color'      => '#FFF8EC',
			'border_hover_border'         => 'solid',
			'border_hover_color'          => '#2A9D8F',
			'background_hover_transition' => f_size( 0.6 ),
		] ),
		f_row( 'Turned, scaled and moved', [
			c_widget( 'button', [ 'text' => 'Turned', '_transform_rotate_popover' => 'transform', '_transform_rotateZ_effect' => f_size( -8, 'deg' ) ] ),
			c_widget( 'button', [ 'text' => 'Larger on hover', '_transform_scale_popover_hover' => 'transform', '_transform_scale_effect_hover' => f_size( 1.3 ), '_transform_transition_hover' => f_size( 400 ) ] ),
			c_widget( 'button', [ 'text' => 'Moved and slanted', '_transform_translate_popover' => 'transform', '_transform_translateY_effect' => f_size( 12 ), '_transform_skew_popover' => 'transform', '_transform_skewX_effect' => f_size( 12, 'deg' ) ] ),
		] ),
		f_feature( 'Appears while scrolling', $moving ),
		f_feature( 'Site colors and fonts', [
			f_heading( 'Primary color and font', 'h3', [ '__globals__' => [ 'title_color' => 'globals/colors?id=primary', 'typography_typography' => 'globals/typography?id=primary' ] ] ),
			f_heading( 'A custom site color', 'h3', [ '__globals__' => [ 'title_color' => 'globals/colors?id=berry' ] ] ),
		] ),
		f_feature( 'CSS class and ID', [ f_text( '<p>Has its own class and ID.</p>', [ '_element_id' => 'my-own-id', '_css_classes' => 'my-own-class another-class' ] ) ], [ 'css_classes' => 'container-class' ] ),
	];
};
