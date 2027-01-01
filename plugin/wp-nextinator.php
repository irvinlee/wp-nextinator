<?php
/**
 * Plugin Name:       WP Nextinator
 * Description:       Exports this site as one package that can be converted into a Next.js app.
 * Version:           0.0.0
 * Requires at least: 6.8
 * Requires PHP:      7.4
 * Author:            Irvin Lee Eduliantes
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       wp-nextinator
 *
 * @package Nextinator
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'NEXTINATOR_VERSION', '0.0.0' );

spl_autoload_register(
	static function ( string $name ): void {
		$file = strtolower( str_replace( '_', '-', $name ) );
		if ( 0 !== strpos( $file, 'nextinator-' ) ) {
			return;
		}
		$prefix = 'nextinator-exporter' === $file ? 'interface' : 'class';
		$path   = __DIR__ . "/includes/$prefix-$file.php";
		if ( is_file( $path ) ) {
			require $path;
		}
	}
);
