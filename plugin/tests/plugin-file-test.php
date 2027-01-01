<?php
/**
 * Tests for the main plugin file.
 *
 * @package Nextinator
 */

use PHPUnit\Framework\TestCase;

/**
 * Checks what WordPress reads and runs when it activates the plugin.
 */
final class Plugin_File_Test extends TestCase {

	private const PLUGIN_FILE = __DIR__ . '/../wp-nextinator.php';

	/**
	 * WordPress blocks activation on versions older than these.
	 *
	 * @dataProvider provide_headers
	 *
	 * @param string $name  Header name.
	 * @param string $value Expected value.
	 */
	public function test_header( string $name, string $value ): void {
		$pattern = '/^ \* ' . preg_quote( $name, '/' ) . ': +' . preg_quote( $value, '/' ) . '$/m';

		$this->assertMatchesRegularExpression( $pattern, file_get_contents( self::PLUGIN_FILE ) );
	}

	/**
	 * Headers that WordPress uses.
	 *
	 * @return array<string, array{string, string}>
	 */
	public function provide_headers(): array {
		return array(
			'oldest WordPress' => array( 'Requires at least', '6.8' ),
			'oldest PHP'       => array( 'Requires PHP', '7.4' ),
			'text domain'      => array( 'Text Domain', 'wp-nextinator' ),
		);
	}

	/**
	 * Packages name the version in the constant, and WordPress shows the one in the header.
	 */
	public function test_versions_match(): void {
		$file = file_get_contents( self::PLUGIN_FILE );

		$this->assertSame( 1, preg_match( '/^ \* Version: +(\S+)$/m', $file, $header ) );
		$this->assertStringContainsString( "define( 'NEXTINATOR_VERSION', '$header[1]' );", $file );
	}

	/**
	 * Any output while loading breaks activation.
	 *
	 * @runInSeparateProcess
	 */
	public function test_loads_without_output(): void {
		define( 'ABSPATH', '/' );

		$this->expectOutputString( '' );

		require self::PLUGIN_FILE;
	}
}
