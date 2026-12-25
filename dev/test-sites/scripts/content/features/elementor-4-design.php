<?php
/** Elementor 4's design tools: styles, states, screen sizes, classes, variables, components and interactions. */

return static function (): array {
	$loaf      = $GLOBALS['wpn_images']['wpn-sample-loaf'];
	$variables = $GLOBALS['wpn_variables'];
	$classes   = $GLOBALS['wpn_classes'];
	$component = $GLOBALS['wpn_component'];
	$box       = static fn( string $text, array $style ): array => a_paragraph( $text, array_merge( [ 'padding' => a_size( 24 ) ], $style ) );

	$interaction = static function ( string $trigger, string $effect, string $direction ): array {
		return a_typed( 'interaction-item', [
			'interaction_id' => a_string( wpn_id() ),
			'trigger'        => a_string( $trigger ),
			'animation'      => a_typed( 'animation-preset-props', [
				'effect'        => a_string( $effect ),
				'type'          => a_string( 'in' ),
				'direction'     => a_string( $direction ),
				'timing_config' => a_typed( 'timing-config', [ 'duration' => a_size( 600, 'ms' ), 'delay' => a_size( 100, 'ms' ) ] ),
			] ),
		] );
	};
	$animated    = static function ( array $element, array $items ): array {
		$element['interactions'] = [ 'version' => 1, 'items' => $items ];
		return $element;
	};
	$price       = static fn( string $key, string $text ): array => a_typed( 'override', [
		'override_key'   => $key,
		'override_value' => a_text( $text ),
		'schema_source'  => [ 'type' => 'component', 'id' => $component ],
	] );
	$card        = static fn( array $overrides ): array => a_element( 'e-component', [
		'component_instance' => a_typed( 'component-instance', array_merge(
			[ 'component_id' => a_number( $component ) ],
			$overrides ? [ 'overrides' => a_typed( 'overrides', $overrides ) ] : []
		) ),
	] );

	$gradient = a_typed( 'background-gradient-overlay', [
		'type'  => a_string( 'linear' ),
		'angle' => a_number( 120 ),
		'stops' => a_typed( 'gradient-color-stop', [
			a_typed( 'color-stop', [ 'color' => a_color( '#E9C46A' ), 'offset' => a_number( 0 ) ] ),
			a_typed( 'color-stop', [ 'color' => a_color( '#E76F51' ), 'offset' => a_number( 100 ) ] ),
		] ),
	] );
	$picture  = a_typed( 'background-image-overlay', [
		'image'    => a_typed( 'image', [ 'src' => a_image( $loaf )['value']['src'], 'size' => a_string( 'large' ) ] ),
		'repeat'   => a_string( 'no-repeat' ),
		'size'     => a_string( 'cover' ),
		'position' => a_string( 'center center' ),
	] );
	$shade    = a_typed( 'background-color-overlay', [ 'color' => a_color( '#00000088' ) ] );
	$layers   = static fn( array $overlays ): array => a_typed( 'background', [ 'background-overlay' => a_typed( 'background-overlay', $overlays ) ] );

	return [
		a_feature( 'Shared classes', [
			a_add_classes( a_paragraph( 'Uses the class "Card".' ), [ $classes['Card'] ] ),
			a_add_classes( a_paragraph( 'Uses "Card" and "Highlight".' ), [ $classes['Card'], $classes['Highlight'] ] ),
			a_add_classes( a_paragraph( 'Uses "Card", with its own text color.', [ 'color' => a_color( '#E76F51' ) ] ), [ $classes['Card'] ] ),
		] ),
		a_feature( 'Variables', [
			a_heading( 'Color and font from variables', 'h3', [
				'color'       => a_variable( 'color', $variables['brand-crust'] ),
				'font-family' => a_variable( 'font', $variables['heading-font'] ),
			] ),
		] ),
		a_feature( 'Component, used three times', [ $card( [] ), $card( [ $price( 'product-name', 'Seeded rye' ) ] ), $card( [ $price( 'product-name', 'Focaccia' ), $price( 'product-price', '7.20' ) ] ) ] ),
		a_feature( 'Changes on hover and on smaller screens', [
			a_add_variants( a_element( 'e-button', [ 'text' => a_text( 'Point at me' ), 'link' => a_link( '/' ) ], [], [ 'background' => a_background( a_color( '#7A3E1D' ) ), 'color' => a_color( '#FFFFFF' ), 'padding' => a_size( 16 ) ] ), [
				a_variant( [ 'background' => a_background( a_color( '#2A9D8F' ) ) ], 'desktop', 'hover' ),
				a_variant( [ 'outline-width' => a_size( 3 ), 'outline-style' => a_string( 'solid' ), 'outline-color' => a_color( '#E9C46A' ) ], 'desktop', 'focus' ),
			] ),
			a_add_variants( a_heading( 'Smaller on tablets and phones', 'h3', [ 'font-size' => a_size( 56 ) ] ), [
				a_variant( [ 'font-size' => a_size( 40 ) ], 'tablet' ),
				a_variant( [ 'font-size' => a_size( 26 ), 'text-align' => a_string( 'center' ) ], 'mobile' ),
			] ),
		] ),
		a_feature( 'Backgrounds', [
			$box( 'Gradient', [ 'background' => $layers( [ $gradient ] ) ] ),
			$box( 'Picture under a shade', [ 'background' => $layers( [ $shade, $picture ] ), 'color' => a_color( '#FFFFFF' ), 'min-height' => a_size( 200 ) ] ),
		] ),
		a_feature( 'Borders, shadows and effects', [
			$box( 'Different corners and sides', [
				'border-radius' => a_typed( 'border-radius-v2', [ 'start-start' => a_size( 0 ), 'start-end' => a_size( 30 ), 'end-start' => a_size( 30 ), 'end-end' => a_size( 0 ) ] ),
				'border-width'  => a_typed( 'border-width-v2', [ 'block-start' => a_size( 1 ), 'block-end' => a_size( 1 ), 'inline-start' => a_size( 8 ), 'inline-end' => a_size( 1 ) ] ),
				'border-color'  => a_color( '#7A3E1D' ),
				'border-style'  => a_string( 'solid' ),
			] ),
			$box( 'Two shadows', [ 'box-shadow' => a_typed( 'box-shadow', array_map(
				static fn( array $s ): array => a_typed( 'shadow', [ 'hOffset' => a_size( $s[0] ), 'vOffset' => a_size( $s[1] ), 'blur' => a_size( $s[2] ), 'spread' => a_size( 0 ), 'color' => a_color( $s[3] ), 'position' => null ] ),
				[ [ 0, 2, 4, '#00000033' ], [ 0, 16, 32, '#00000022' ] ]
			) ) ] ),
			$box( 'Turned and half see-through', [
				'transform' => a_typed( 'transform', [ 'transform-functions' => a_typed( 'transform-functions', [ a_typed( 'transform-rotate', [ 'x' => a_size( 0, 'deg' ), 'y' => a_size( 0, 'deg' ), 'z' => a_size( -2, 'deg' ) ] ) ] ) ] ),
				'opacity'   => a_size( 50, '%' ),
			] ),
			a_element( 'e-image', [ 'image' => a_image( $loaf ) ], [], [
				'width'        => a_size( 240 ),
				'height'       => a_size( 240 ),
				'object-fit'   => a_string( 'cover' ),
				'filter'       => a_typed( 'filter', [ a_typed( 'css-filter-func', [ 'func' => a_string( 'grayscale' ), 'args' => a_typed( 'color-tone', [ 'size' => a_size( 80, '%' ) ] ) ] ) ] ),
			] ),
		] ),
		a_feature( 'Text styles', [
			a_heading( 'Outlined, spaced capitals', 'h3', [ 'text-transform' => a_string( 'uppercase' ), 'letter-spacing' => a_size( 4 ), 'color' => a_color( '#FFF8EC' ), 'stroke' => a_typed( 'stroke', [ 'color' => a_color( '#7A3E1D' ), 'width' => a_size( 2 ) ] ) ] ),
			a_paragraph( 'This paragraph runs in two columns, with a gap between them and more space between the lines. It has to be long enough to fill both of them, so here is a little more about bread. The dough rests overnight in a cool room. In the morning we shape it, let it rise once more and slide it into the oven. An hour later the first loaves are ready for the shelf.', [ 'column-count' => a_number( 2 ), 'column-gap' => a_size( 32 ), 'line-height' => a_size( 2, 'em' ), 'font-style' => a_string( 'italic' ) ] ),
		] ),
		a_feature( 'Stays at the top while scrolling', [
			a_paragraph( 'Sticky label', [ 'position' => a_string( 'sticky' ), 'inset-block-start' => a_size( 0 ), 'z-index' => a_number( 2 ), 'background' => a_background( a_color( '#E9C46A' ) ) ] ),
			a_element( 'e-div-block', [], [ a_paragraph( 'A tall area, so there is something to scroll past.' ) ], [ 'min-height' => a_size( 500 ) ] ),
		] ),
		a_feature( 'Interactions', [
			$animated( a_heading( 'Fades in when it comes into view', 'h3' ), [ $interaction( 'scrollIn', 'fade', '' ) ] ),
			$animated( a_paragraph( 'Slides in from the left when the page loads.' ), [ $interaction( 'load', 'slide', 'left' ) ] ),
		] ),
	];
};
