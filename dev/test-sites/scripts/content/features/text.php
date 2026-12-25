<?php
/** Text widgets in the older format. */

return static function (): array {
	$heading_levels = array_map(
		static fn( string $tag ): array => f_heading( "A heading as $tag", $tag ),
		[ 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'div', 'span', 'p' ]
	);
	$button_sizes   = array_map(
		static fn( string $size ): array => c_widget( 'button', [ 'text' => "Size $size", 'size' => $size, 'link' => f_link( '#' ) ] ),
		[ 'xs', 'sm', 'md', 'lg', 'xl' ]
	);
	$button_types   = array_map(
		static fn( string $type ): array => c_widget( 'button', [ 'text' => ucfirst( $type ), 'button_type' => $type, 'link' => f_link( '#' ) ] ),
		[ 'info', 'success', 'warning', 'danger' ]
	);
	$alerts         = array_map(
		static fn( string $type ): array => c_widget( 'alert', [ 'alert_type' => $type, 'alert_title' => ucfirst( $type ), 'alert_description' => 'The oven is <strong>warm</strong>.' ] ),
		[ 'info', 'success', 'warning', 'danger' ]
	);

	return [
		f_row( 'Heading levels', $heading_levels, 'column' ),
		f_feature( 'Heading styles', [
			f_heading( 'Large, centered and spaced out', 'h3', [
				'align'                      => 'center',
				'title_color'                => '#2A9D8F',
				'typography_typography'      => 'custom',
				'typography_font_family'     => 'Playfair Display',
				'typography_font_size'       => f_size( 54 ),
				'typography_font_size_tablet' => f_size( 40 ),
				'typography_font_size_mobile' => f_size( 28 ),
				'typography_font_weight'     => '700',
				'typography_font_style'      => 'italic',
				'typography_text_transform'  => 'uppercase',
				'typography_text_decoration' => 'underline',
				'typography_line_height'     => f_size( 1.3, 'em' ),
				'typography_letter_spacing'  => f_size( 2 ),
				'typography_word_spacing'    => f_size( 6 ),
			] ),
			f_heading( 'Outlined with a shadow', 'h3', [
				'title_color'                  => '#FFF8EC',
				'text_stroke_text_stroke_type' => 'yes',
				'text_stroke_text_stroke'      => f_size( 2 ),
				'text_stroke_stroke_color'     => '#7A3E1D',
				'text_shadow_text_shadow_type' => 'yes',
				'text_shadow_text_shadow'      => [ 'horizontal' => 4, 'vertical' => 4, 'blur' => 6, 'color' => 'rgba(0,0,0,0.4)' ],
			] ),
			f_heading( 'A link that changes color', 'h3', [ 'link' => f_link( 'https://example.com/', true ), 'title_hover_color' => '#E76F51' ] ),
			f_heading( 'Blended with its background', 'h3', [ 'title_color' => '#E9C46A', 'blend_mode' => 'difference' ] ),
			f_heading( 'Words with <em>emphasis</em> &amp; an entity', 'h3' ),
		] ),
		f_feature( 'Text editor', [
			f_text( '<p>Plain text with <strong>bold</strong>, <em>italic</em>, <u>underlined</u>, <del>deleted</del>, <code>code</code>, H<sub>2</sub>O and x<sup>2</sup>. A <a href="/features-media/">link inside</a> and a <a href="https://example.com/" target="_blank" rel="noopener nofollow">link outside</a>.</p><p style="text-align: right">Aligned to the right.</p><p><span style="color: #e76f51; font-size: 22px">Colored and larger.</span></p>' ),
			f_text( '<h3>A heading inside text</h3><ul><li>Rye<ul><li>Light</li><li>Dark</li></ul></li><li>Wheat</li></ul><ol start="3"><li>Shape</li><li>Bake</li></ol><blockquote><p>Good bread takes time.</p></blockquote><hr /><pre>4:00  Light the oven</pre>' ),
			f_text( '<table><thead><tr><th>Loaf</th><th>Price</th></tr></thead><tbody><tr><td>Sourdough</td><td>6.50</td></tr><tr><td>Rye</td><td>5.80</td></tr></tbody></table>' ),
			f_text( '<p>Once a week we open the bakery at night. The first letter is a drop cap, and the text runs in two columns on wide screens. It needs a few more words to fill both columns, so here is one more sentence about flour, water, salt and patience.</p>', [ 'drop_cap' => 'yes', 'text_columns' => '2', 'column_gap' => f_size( 40 ), 'text_columns_mobile' => '1' ] ),
		] ),
		f_row( 'Button sizes', $button_sizes ),
		f_row( 'Button types', $button_types ),
		f_row( 'Button styles', [
			c_widget( 'button', [ 'text' => 'Icon before', 'selected_icon' => f_icon( 'arrow-left' ), 'icon_align' => 'row', 'icon_indent' => f_size( 12 ), 'link' => f_link( '#' ) ] ),
			c_widget( 'button', [ 'text' => 'Icon after', 'selected_icon' => f_icon( 'arrow-right' ), 'icon_align' => 'row-reverse', 'link' => f_link( '#' ) ] ),
			c_widget( 'button', [
				'text'                          => 'Gradient, border and hover',
				'link'                          => f_link( '#' ),
				'background_background'         => 'gradient',
				'background_color'              => '#7A3E1D',
				'background_color_b'            => '#E9C46A',
				'border_border'                 => 'dashed',
				'border_width'                  => f_box( 3, 3, 3, 3 ),
				'border_color'                  => '#2B2B2B',
				'border_radius'                 => f_box( 30, 30, 30, 30 ),
				'text_padding'                  => f_box( 18, 36, 18, 36 ),
				'button_box_shadow_box_shadow_type' => 'yes',
				'button_box_shadow_box_shadow'  => f_shadow( 0, 6, 14, 0, 'rgba(0,0,0,0.3)' ),
				'hover_color'                   => '#FFFFFF',
				'button_background_hover_background' => 'classic',
				'button_background_hover_color' => '#2A9D8F',
				'hover_animation'               => 'grow',
			] ),
			c_widget( 'button', [ 'text' => 'Full width', 'align' => 'justify', 'link' => f_link( '#' ), 'button_css_id' => 'full-width-button' ] ),
		] ),
		f_feature( 'Alerts', $alerts ),
		f_feature( 'Dividers and space', [
			c_widget( 'divider', [ 'style' => 'dashed', 'weight' => f_size( 3 ), 'color' => '#7A3E1D', 'width' => f_size( 60, '%' ), 'align' => 'center' ] ),
			c_widget( 'divider', [ 'look' => 'line_text', 'text' => 'or', 'style' => 'double', 'weight' => f_size( 4 ) ] ),
			c_widget( 'divider', [ 'look' => 'line_icon', 'icon' => f_icon( 'bread-slice' ), 'style' => 'wavy' ] ),
			c_widget( 'spacer', [ 'space' => f_size( 80 ), 'space_mobile' => f_size( 20 ) ] ),
		] ),
		f_feature( 'Text on a path', [
			c_widget( 'text-path', [ 'text' => 'Bread rises on a wave', 'path' => 'wave' ] ),
			c_widget( 'text-path', [ 'text' => 'And goes round in a circle', 'path' => 'circle', 'align' => 'center' ] ),
		] ),
		f_feature( 'HTML, shortcode and anchor', [
			c_widget( 'menu-anchor', [ 'anchor' => 'custom-code' ] ),
			c_widget( 'html', [ 'html' => '<div class="handmade"><style>.handmade{border-left:4px solid #2A9D8F;padding-left:12px}</style><p>Handwritten HTML with its own style.</p><details><summary>More</summary><p>Hidden until opened.</p></details></div>' ] ),
			c_widget( 'shortcode', [ 'shortcode' => '[gallery ids="' . implode( ',', array_slice( $GLOBALS['wpn_images'], 0, 3 ) ) . '" columns="3"]' ] ),
			c_widget( 'button', [ 'text' => 'Jump to the custom code', 'link' => f_link( '#custom-code' ) ] ),
		] ),
	];
};
