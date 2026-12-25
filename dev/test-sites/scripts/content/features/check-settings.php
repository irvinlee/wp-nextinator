<?php
/**
 * Finds mistakes in the settings of older-format elements. Elementor saves
 * them without complaint, and then ignores them. Elementor 4 elements aren't
 * checked here, because Elementor drops their mistakes and wpn_check_saved()
 * then notices.
 */

use Elementor\Control_Animation;
use Elementor\Control_Base_Units;
use Elementor\Control_Hover_Animation;
use Elementor\Core\Frontend\Performance;
use Elementor\Modules\Promotions\Widgets\Pro_Widget_Promotion;
use Elementor\Plugin;

/** Settings that Elementor's editor stores without a control. */
const WPN_SETTINGS_WITHOUT_CONTROL = [ '__globals__' => true, '_title' => true, '_column_size' => true, '_id' => true ];

function wpn_setting_problems( string $slug, array $elements ): array {
	$problems = [];
	foreach ( $elements as $element ) {
		$name = $element['widgetType'] ?? $element['elType'];
		$type = isset( $element['widgetType'] )
			? Plugin::$instance->widgets_manager->get_widget_types( $name )
			: Plugin::$instance->elements_manager->get_element_types( $name );
		if ( ! $type || $type instanceof Pro_Widget_Promotion ) {
			$problems[] = "$slug: $name isn't an element of the free Elementor plugin";
			continue;
		}
		if ( ! method_exists( $type, 'get_props_schema' ) ) {
			Performance::set_use_style_controls( true );
			$controls = $type->get_controls();
			Performance::set_use_style_controls( false );
			$problems = array_merge( $problems, wpn_control_problems( "$slug: $name", $controls, $element['settings'] ) );
		}
		$problems = array_merge( $problems, wpn_setting_problems( $slug, $element['elements'] ) );
	}
	return $problems;
}

/** @param array $controls The settings Elementor has, by name. */
function wpn_control_problems( string $where, array $controls, array $settings ): array {
	$problems = [];
	$globals  = $settings['__globals__'] ?? [];
	foreach ( $globals as $key => $reference ) {
		if ( ! in_array( $reference, wpn_global_references(), true ) ) {
			$problems[] = "$where: $key uses $reference, which the site doesn't have";
		}
	}
	$settings = array_diff_key( $settings, WPN_SETTINGS_WITHOUT_CONTROL );
	foreach ( array_keys( $settings + $globals ) as $key ) {
		$control = $controls[ $key ] ?? $controls[ preg_replace( '/_(tablet|mobile)$/', '', $key ) ] ?? null;
		if ( ! $control || ( ! isset( $controls[ $key ] ) && empty( $control['is_responsive'] ) ) ) {
			$problems[] = "$where has no setting $key";
		} elseif ( isset( $settings[ $key ] ) && 'repeater' === $control['type'] ) {
			$fields = array_column( $control['fields'], null, 'name' );
			foreach ( $settings[ $key ] as $item ) {
				$problems = array_merge( $problems, wpn_control_problems( "$where, $key", $fields, $item ) );
			}
		} elseif ( isset( $settings[ $key ] ) ) {
			$allowed = wpn_allowed_values( $control );
			$value   = is_array( $settings[ $key ] ) ? $settings[ $key ]['unit'] ?? null : $settings[ $key ];
			if ( null !== $allowed && null !== $value && ! in_array( (string) $value, array_map( 'strval', $allowed ), true ) ) {
				$problems[] = "$where: $value isn't allowed in $key";
			}
		}
	}
	return $problems;
}

/** The values a setting offers, or the units for a size. Null if it takes anything, such as text. */
function wpn_allowed_values( array $control ): ?array {
	$type    = Plugin::$instance->controls_manager->get_control( $control['type'] );
	$control = array_merge( $type->get_settings(), $control );
	if ( $type instanceof Control_Base_Units ) {
		return array_filter( array_merge( $control['size_units'], [ $control['default']['unit'] ?? null ] ), 'is_string' );
	}
	if ( $type instanceof Control_Animation ) {
		return array_merge( [ '', 'none' ], ...array_map( 'array_keys', array_values( $type::get_animations() ) ) );
	}
	if ( $type instanceof Control_Hover_Animation ) {
		return array_merge( [ '' ], array_keys( $type::get_animations() ) );
	}
	if ( in_array( $control['type'], [ 'switcher', 'popover_toggle' ], true ) ) {
		return [ '', $control['return_value'] ];
	}
	if ( empty( $control['options'] ) ) {
		return null;
	}
	$allowed = [];
	foreach ( $control['options'] as $option => $details ) {
		// Some lists are divided into groups, each with its own options.
		$allowed = array_merge( $allowed, isset( $details['options'] ) ? array_keys( $details['options'] ) : [ $option ] );
	}
	return $allowed;
}

/** References to the site's own colors and fonts, as elements store them. */
function wpn_global_references(): array {
	$design     = Plugin::$instance->kits_manager->get_active_kit()->get_meta( '_elementor_page_settings' );
	$references = [];
	foreach ( [ 'colors', 'typography' ] as $kind ) {
		foreach ( [ 'system', 'custom' ] as $group ) {
			foreach ( $design[ "{$group}_$kind" ] ?? [] as $item ) {
				$references[] = "globals/$kind?id={$item['_id']}";
			}
		}
	}
	return $references;
}
