<?php
/**
 * Short forms for the settings on the feature site's pages. The c_ and a_
 * functions they build on are in ../lib.php.
 */

/** @param int|float $size */
function f_size( $size, string $unit = 'px' ): array {
	return [ 'unit' => $unit, 'size' => $size, 'sizes' => [] ];
}

function f_box( int $top, int $right, int $bottom, int $left, string $unit = 'px' ): array {
	return [
		'unit'     => $unit,
		'top'      => (string) $top,
		'right'    => (string) $right,
		'bottom'   => (string) $bottom,
		'left'     => (string) $left,
		'isLinked' => $top === $right && $right === $bottom && $bottom === $left,
	];
}

function f_gap( int $size ): array {
	return [ 'column' => (string) $size, 'row' => (string) $size, 'isLinked' => true, 'unit' => 'px' ];
}

function f_shadow( int $x, int $y, int $blur, int $spread, string $color ): array {
	return [ 'horizontal' => $x, 'vertical' => $y, 'blur' => $blur, 'spread' => $spread, 'color' => $color ];
}

function f_link( string $url, bool $new_tab = false ): array {
	return [ 'url' => $url, 'is_external' => $new_tab ? 'on' : '', 'nofollow' => '' ];
}

function f_icon( string $name, string $library = 'fa-solid' ): array {
	return [ 'value' => ( 'fa-brands' === $library ? 'fab' : 'fas' ) . " fa-$name", 'library' => $library ];
}

/** Images for galleries and carousels. */
function f_gallery( array $ids ): array {
	return array_map( static fn( int $id ): array => [ 'id' => $id, 'url' => wp_get_attachment_url( $id ) ], $ids );
}

function f_heading( string $title, string $tag = 'h2', array $settings = [] ): array {
	return c_widget( 'heading', array_merge( [ 'title' => $title, 'header_size' => $tag ], $settings ) );
}

function f_text( string $html, array $settings = [] ): array {
	return c_widget( 'text-editor', array_merge( [ 'editor' => $html ], $settings ) );
}

/** One feature: a small label, so a failure is easy to find, and the feature under it. */
function f_feature( string $label, array $children, array $settings = [] ): array {
	return c_container(
		array_merge( [ f_heading( $label, 'h2', [ 'size' => 'medium' ] ) ], $children ),
		array_merge( [ 'flex_direction' => 'column', 'padding' => f_box( 30, 20, 30, 20 ) ], $settings )
	);
}

/** One feature whose widgets stand next to each other. */
function f_row( string $label, array $children, string $direction = 'row' ): array {
	return f_feature( $label, [ f_inner( $children, [ 'flex_direction' => $direction, 'flex_wrap' => 'wrap', 'flex_gap' => f_gap( 20 ) ] ) ] );
}

/** A container without a label, for use inside another one. */
function f_inner( array $children, array $settings = [] ): array {
	return c_container( $children, array_merge( [ 'content_width' => 'full' ], $settings ), true );
}

/* ---------- Elementor 4 ---------- */

function a_boolean( bool $value ): array {
	return [ '$$type' => 'boolean', 'value' => $value ];
}

/** @param int|float $value */
function a_number( $value ): array {
	return [ '$$type' => 'number', 'value' => a_number_value( $value ) ];
}

function a_variable( string $kind, string $id ): array {
	return [ '$$type' => "global-$kind-variable", 'value' => $id ];
}

function a_typed( string $type, array $value ): array {
	return [ '$$type' => $type, 'value' => $value ];
}

function a_variant( array $props, string $breakpoint = 'desktop', ?string $state = null ): array {
	return [
		'meta'       => [ 'breakpoint' => $breakpoint, 'state' => $state ],
		'props'      => $props,
		'custom_css' => null,
	];
}

/** Adds styles for another screen size or state to an element that has its own style. */
function a_add_variants( array $element, array $variants ): array {
	$style_id = array_key_first( $element['styles'] );
	foreach ( $variants as $variant ) {
		$element['styles'][ $style_id ]['variants'][] = $variant;
	}
	return $element;
}

/** Adds global classes to an element, before its own style. */
function a_add_classes( array $element, array $class_ids ): array {
	$own                            = $element['settings']['classes']['value'] ?? [];
	$element['settings']['classes'] = a_typed( 'classes', array_merge( $class_ids, $own ) );
	return $element;
}

function a_heading( string $text, string $tag = 'h2', array $style = [] ): array {
	return a_element( 'e-heading', [ 'title' => a_text( $text ), 'tag' => a_string( $tag ) ], [], $style );
}

function a_paragraph( string $text, array $style = [], string $tag = 'p' ): array {
	return a_element( 'e-paragraph', [ 'paragraph' => a_text( $text ), 'tag' => a_string( $tag ) ], [], $style );
}

function a_icon( string $name ): array {
	return a_typed( 'icon', [ 'value' => a_string( "fa-solid fa-$name" ), 'library' => a_string( 'fa-solid' ) ] );
}

function a_feature( string $label, array $children, array $style = [] ): array {
	return a_element( 'e-flexbox', [ 'tag' => a_string( 'section' ) ], array_merge( [ a_heading( $label ) ], $children ), array_merge( [
		'flex-direction' => a_string( 'column' ),
		'gap'            => a_size( 16 ),
		'padding'        => a_size( 30 ),
	], $style ) );
}
