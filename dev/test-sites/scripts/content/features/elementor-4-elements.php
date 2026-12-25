<?php
/** Every free Elementor 4 element. */

return static function (): array {
	[ $loaf, $counter, $oven ] = array_values( $GLOBALS['wpn_images'] );
	$video                     = a_typed( 'video-src', [ 'id' => [ '$$type' => 'video-attachment-id', 'value' => $GLOBALS['wpn_video'] ], 'url' => null ] );

	$tab       = static fn( string $label ): array => a_element( 'e-tab', [], [ a_paragraph( $label, [], 'span' ) ] );
	$tabs      = array_map( $tab, [ 'Bread', 'Buns', 'Coffee' ] );
	$panels    = [
		[ a_paragraph( 'Sourdough, rye and focaccia.' ) ],
		[ a_element( 'e-image', [ 'image' => a_image( $counter ) ] ), a_paragraph( 'Cardamom and cinnamon.' ) ],
		[ a_paragraph( 'Filter coffee only.' ), a_element( 'e-button', [ 'text' => a_text( 'See prices' ), 'link' => a_link( '/features-text/' ) ] ) ],
	];
	$panels    = array_map(
		static fn( array $tab, array $children ): array => a_element( 'e-tab-content', [ 'tab-id' => a_string( $tab['id'] ) ], $children ),
		$tabs,
		$panels
	);
	$list_item = static fn( string $text, string $icon ): array => a_element( 'e-list-item', [], [
		a_element( 'e-list-item-marker', [], [ a_element( 'e-svg', [ 'svg' => a_icon( $icon ) ] ) ] ),
		a_element( 'e-list-item-content', [], [ a_paragraph( $text ) ] ),
	] );
	$question  = static fn( string $title, array $children ): array => a_element( 'e-accordion-item', [], [
		a_element( 'e-accordion-item-header', [ 'different_open_icon' => a_boolean( true ) ], [
			a_element( 'e-accordion-item-title', [], [ a_paragraph( $title, [], 'span' ) ] ),
			a_element( 'e-accordion-item-icon', [], [ a_element( 'e-svg', [ 'svg' => a_icon( 'plus' ) ] ) ] ),
			a_element( 'e-accordion-item-icon-open', [], [ a_element( 'e-svg', [ 'svg' => a_icon( 'minus' ) ] ) ] ),
		] ),
		a_element( 'e-accordion-item-content', [], $children ),
	] );

	return [
		a_feature( 'Elementor 4 text', array_merge(
			array_map( static fn( string $tag ): array => a_heading( "Heading as $tag", $tag ), [ 'h1', 'h2', 'h3', 'h4', 'h5', 'h6' ] ),
			[
				a_paragraph( 'With <strong>bold</strong>, <em>italic</em> and <a href="/">a link</a>.' ),
				a_element( 'e-heading', [ 'title' => a_text( 'A linked heading' ), 'tag' => a_string( 'h3' ), 'link' => a_link( 'https://example.com/' ) ] ),
				a_element( 'e-divider' ),
			]
		) ),
		a_feature( 'Elementor 4 image, icon and buttons', [
			a_element( 'e-image', [ 'image' => a_image( $loaf ), 'link' => a_link( '/' ) ], [], [ 'width' => a_size( 300 ) ] ),
			a_element( 'e-svg', [ 'svg' => a_icon( 'mug-hot' ) ], [], [ 'width' => a_size( 64 ), 'height' => a_size( 64 ), 'color' => a_color( '#7A3E1D' ) ] ),
			a_element( 'e-button', [ 'text' => a_text( 'A link' ), 'link' => a_link( 'https://example.com/' ) ] ),
			a_element( 'e-button', [ 'text' => a_text( 'A button without a link' ) ] ),
		] ),
		a_feature( 'Elementor 4 grid', [
			a_element( 'e-grid', [], array_map( static fn( string $text ): array => a_paragraph( $text, [ 'background' => a_background( a_color( '#E9C46A' ) ), 'padding' => a_size( 20 ) ] ), [ 'One', 'Two', 'Three', 'Four', 'Five' ] ), [
				'grid-template-columns' => a_string( '2fr 1fr 1fr' ),
				'gap'                   => a_size( 12 ),
			] ),
		] ),
		a_feature( 'Elementor 4 tabs', [
			a_element( 'e-tabs', [ 'default-active-tab' => a_number( 1 ) ], [
				a_element( 'e-tabs-menu', [], $tabs ),
				a_element( 'e-tabs-content-area', [], $panels ),
			] ),
		] ),
		a_feature( 'Elementor 4 list', [
			a_element( 'e-list', [], [ $list_item( 'Flour', 'check' ), $list_item( 'Water', 'check' ), $list_item( 'Salt', 'star' ) ] ),
			a_element( 'e-list', [ 'tag' => a_string( 'ol' ), 'show_markers' => a_boolean( false ) ], [ $list_item( 'Mix', 'check' ), $list_item( 'Bake', 'check' ) ] ),
		] ),
		a_feature( 'Elementor 4 accordion', [
			a_element( 'e-accordion', [ 'different_open_icon' => a_boolean( true ), 'faq_schema' => a_boolean( true ) ], [
				$question( 'Is the bread vegan?', [ a_paragraph( 'All of it, except the brioche.' ) ] ),
				$question( 'Can I see the oven?', [ a_paragraph( 'On open days.' ), a_element( 'e-image', [ 'image' => a_image( $oven ) ], [], [ 'width' => a_size( 240 ) ] ) ] ),
			] ),
		] ),
		a_feature( 'Elementor 4 video and map', [
			a_element( 'e-self-hosted-video', [ 'source' => $video, 'mute' => a_boolean( true ), 'loop' => a_boolean( true ) ], [], [ 'width' => a_size( 480 ), 'max-width' => a_size( 100, '%' ) ] ),
			a_element( 'e-youtube', [ 'source' => a_string( 'https://www.youtube.com/watch?v=XHOmBV4js_E' ), 'privacy_mode' => a_boolean( true ), 'lazyload' => a_boolean( true ) ] ),
			a_element( 'e-google-maps', [ 'location' => a_string( 'London Eye, London, United Kingdom' ), 'zoom' => a_number( 12 ) ] ),
		] ),
		a_element( 'e-background-video', [ 'source' => $video ], [
			a_element( 'e-background-video-content', [], [ a_heading( 'Text on a moving background' ) ] ),
			a_element( 'e-background-video-controls', [], [
				a_element( 'e-background-video-play', [], [ a_paragraph( 'Play', [], 'span' ) ] ),
				a_element( 'e-background-video-pause', [], [ a_paragraph( 'Pause', [], 'span' ) ] ),
			] ),
		], [ 'min-height' => a_size( 300 ) ] ),
	];
};
