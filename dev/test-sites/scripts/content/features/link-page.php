<?php
/** Elementor's ready-made parts: a page of links, a chat button and a floating bar. */

return static function (): array {
	[ $loaf, $counter ] = array_values( $GLOBALS['wpn_images'] );

	return [
		c_container( [
			c_widget( 'link-in-bio', [
				'identity_image_style' => 'profile',
				'identity_image'       => c_image_setting( $loaf ),
				'bio_heading'          => 'Juniper Lane Bakery',
				'bio_title'            => 'Bread, buns and coffee',
				'bio_description'      => 'All our links in one place.',
				'icon'                 => [ c_repeater_item( [ 'icon_platform' => 'Instagram', 'icon_url' => f_link( 'https://example.com/instagram', true ) ] ) ],
				'cta_link'             => [
					c_repeater_item( [ 'cta_link_text' => 'Order bread', 'cta_link_url' => f_link( '/features-text/' ) ] ),
					c_repeater_item( [ 'cta_link_text' => 'Find us', 'cta_link_url' => f_link( '/contact/' ) ] ),
				],
			] ),
		] ),
		c_container( [
			c_widget( 'contact-buttons', [
				'chat_button_platform' => 'Email',
				'chat_button_mail'     => 'hello@example.com',
				'top_bar_title'        => 'Juniper Lane Bakery',
				'top_bar_subtitle'     => 'Answers within a day',
				'top_bar_image'        => c_image_setting( $counter ),
				'message_bubble_name'  => 'Pim',
				'message_bubble_body'  => 'Hello! What can we bake for you?',
			] ),
		] ),
		c_container( [
			c_widget( 'floating-bars-var-1', [
				'announcement_icon' => f_icon( 'bullhorn' ),
				'announcement_text' => 'Cardamom buns are back this Saturday',
				'cta_text'          => 'Order now',
				'cta_link'          => f_link( '/features-text/' ),
			] ),
		] ),
	];
};
