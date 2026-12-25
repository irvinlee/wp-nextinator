<?php
/** Images, video, audio, icons and maps in the older format. */

return static function (): array {
	[ $loaf, $counter, $oven, $rye, $buns ] = array_values( $GLOBALS['wpn_images'] );
	$video                                  = $GLOBALS['wpn_video'];

	return [
		f_row( 'Image sizes and links', [
			c_widget( 'image', [ 'image' => c_image_setting( $loaf ), 'image_size' => 'thumbnail', 'caption_source' => 'custom', 'caption' => 'Thumbnail with a caption' ] ),
			c_widget( 'image', [ 'image' => c_image_setting( $counter ), 'image_size' => 'medium', 'link_to' => 'custom', 'link' => f_link( 'https://example.com/', true ) ] ),
			c_widget( 'image', [ 'image' => c_image_setting( $oven ), 'image_size' => 'medium', 'link_to' => 'file', 'open_lightbox' => 'yes' ] ),
			c_widget( 'image', [ 'image' => c_image_setting( $rye ), 'image_size' => 'custom', 'image_custom_dimension' => [ 'width' => '240', 'height' => '240' ] ] ),
		] ),
		f_row( 'Image styles', [
			c_widget( 'image', [
				'image'                             => c_image_setting( $loaf ),
				'image_size'                        => 'medium',
				'image_border_border'               => 'solid',
				'image_border_width'                => f_box( 6, 6, 6, 6 ),
				'image_border_color'                => '#E9C46A',
				'image_border_radius'               => f_box( 50, 50, 50, 50, '%' ),
				'image_box_shadow_box_shadow_type'  => 'yes',
				'image_box_shadow_box_shadow'       => f_shadow( 0, 10, 24, 2, 'rgba(0,0,0,0.35)' ),
			] ),
			c_widget( 'image', [
				'image'                       => c_image_setting( $counter ),
				'image_size'                  => 'medium',
				'opacity'                     => f_size( 0.7 ),
				'css_filters_css_filter'      => 'custom',
				'css_filters_brightness'      => f_size( 120 ),
				'css_filters_saturate'        => f_size( 40 ),
				'css_filters_hue'             => f_size( 90 ),
				'hover_animation'             => 'float',
			] ),
			c_widget( 'image', [ 'image' => c_image_setting( $buns ), 'image_size' => 'medium', 'width' => f_size( 200, 'px' ), 'height' => f_size( 260 ), 'object-fit' => 'cover' ] ),
			c_widget( 'image', [ 'image' => c_image_setting( $oven ), 'image_size' => 'medium', '_mask_switch' => 'yes', '_mask_shape' => 'circle', '_mask_size' => 'cover' ] ),
		] ),
		f_row( 'Image box', [
			c_widget( 'image-box', [ 'image' => c_image_setting( $loaf ), 'thumbnail_size' => 'medium', 'title_text' => 'Image above', 'description_text' => 'With a description and a link.', 'link' => f_link( '/' ) ] ),
			c_widget( 'image-box', [ 'image' => c_image_setting( $rye ), 'thumbnail_size' => 'thumbnail', 'title_text' => 'Image beside', 'description_text' => 'The text sits next to it.', 'position' => 'left', 'title_size' => 'h4' ] ),
		] ),
		f_feature( 'Gallery', [
			c_widget( 'image-gallery', [ 'wp_gallery' => f_gallery( array_values( $GLOBALS['wpn_images'] ) ), 'gallery_columns' => '5', 'thumbnail_size' => 'medium', 'open_lightbox' => 'yes' ] ),
		] ),
		f_feature( 'Carousels', [
			c_widget( 'image-carousel', [ 'carousel_name' => 'Several slides', 'carousel' => f_gallery( array_values( $GLOBALS['wpn_images'] ) ), 'thumbnail_size' => 'medium', 'slides_to_show' => '3', 'slides_to_scroll' => '1', 'slides_to_show_mobile' => '1', 'navigation' => 'both', 'autoplay' => 'no', 'caption_type' => 'title' ] ),
			c_widget( 'image-carousel', [ 'carousel_name' => 'One fading slide', 'carousel' => f_gallery( [ $loaf, $counter, $oven ] ), 'thumbnail_size' => 'large', 'slides_to_show' => '1', 'navigation' => 'dots', 'effect' => 'fade', 'autoplay' => 'no' ] ),
		] ),
		f_feature( 'Video', [
			c_widget( 'video', [ 'video_type' => 'hosted', 'hosted_url' => [ 'id' => $video, 'url' => wp_get_attachment_url( $video ) ], 'aspect_ratio' => '169', 'mute' => 'yes', 'loop' => 'yes' ] ),
			c_widget( 'video', [ 'video_type' => 'youtube', 'youtube_url' => 'https://www.youtube.com/watch?v=XHOmBV4js_E', 'show_image_overlay' => 'yes', 'image_overlay' => c_image_setting( $oven ), 'show_play_icon' => 'yes', 'yt_privacy' => 'yes' ] ),
		] ),
		f_feature( 'Sound and map from other websites', [
			c_widget( 'audio', [ 'link' => f_link( 'https://soundcloud.com/shchxango/john-coltrane-1963-my-favorite' ), 'visual' => 'no' ] ),
			c_widget( 'google_maps', [ 'address' => 'London Eye, London, United Kingdom', 'zoom' => f_size( 12 ), 'height' => f_size( 260 ) ] ),
		] ),
		f_row( 'Icons', [
			c_widget( 'icon', [ 'selected_icon' => f_icon( 'mug-hot' ) ] ),
			c_widget( 'icon', [ 'selected_icon' => f_icon( 'seedling' ), 'view' => 'stacked', 'shape' => 'circle', 'primary_color' => '#7A3E1D', 'secondary_color' => '#FFF8EC', 'size' => f_size( 40 ) ] ),
			c_widget( 'icon', [ 'selected_icon' => f_icon( 'clock' ), 'view' => 'framed', 'shape' => 'square', 'link' => f_link( '/' ), 'hover_animation' => 'wobble-vertical', 'rotate' => f_size( 15, 'deg' ) ] ),
		] ),
		f_row( 'Icon box', [
			c_widget( 'icon-box', [ 'selected_icon' => f_icon( 'truck' ), 'title_text' => 'Delivery', 'description_text' => 'Within five streets.', 'link' => f_link( '/features-text/' ) ] ),
			c_widget( 'icon-box', [ 'selected_icon' => f_icon( 'store' ), 'view' => 'stacked', 'shape' => 'rounded', 'title_text' => 'Pick up', 'description_text' => 'From seven in the morning.', 'position' => 'inline-start' ] ),
		] ),
		f_row( 'Icon list', [
			c_widget( 'icon-list', [ 'icon_list' => [
				c_repeater_item( [ 'text' => 'Stacked', 'selected_icon' => f_icon( 'check' ) ] ),
				c_repeater_item( [ 'text' => 'With a link', 'selected_icon' => f_icon( 'link' ), 'link' => f_link( '/' ) ] ),
				c_repeater_item( [ 'text' => 'Without an icon', 'selected_icon' => [ 'value' => '', 'library' => '' ] ] ),
			], 'divider' => 'yes', 'divider_style' => 'dotted', 'space_between' => f_size( 16 ), 'icon_color' => '#2A9D8F' ] ),
			c_widget( 'icon-list', [ 'view' => 'inline', 'icon_list' => [
				c_repeater_item( [ 'text' => 'In', 'selected_icon' => f_icon( 'star' ) ] ),
				c_repeater_item( [ 'text' => 'one', 'selected_icon' => f_icon( 'star' ) ] ),
				c_repeater_item( [ 'text' => 'line', 'selected_icon' => f_icon( 'star' ) ] ),
			] ] ),
		] ),
		f_feature( 'Social icons', [
			c_widget( 'social-icons', [ 'shape' => 'circle', 'icon_color' => 'custom', 'icon_primary_color' => '#7A3E1D', 'icon_secondary_color' => '#FFFFFF', 'hover_animation' => 'grow', 'social_icon_list' => array_map(
				static fn( string $name ): array => c_repeater_item( [ 'social_icon' => f_icon( $name, 'fa-brands' ), 'link' => f_link( "https://example.com/$name", true ) ] ),
				[ 'facebook', 'instagram', 'youtube' ]
			) ] ),
		] ),
	];
};
