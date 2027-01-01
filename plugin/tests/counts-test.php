<?php
/**
 * Tests for the item counts.
 *
 * @package Nextinator
 */

use PHPUnit\Framework\TestCase;

/**
 * Checks that lost items are noticed.
 */
final class Counts_Test extends TestCase {

	/**
	 * Loads the class without WordPress.
	 */
	public static function setUpBeforeClass(): void {
		require_once __DIR__ . '/../includes/interface-nextinator-exporter.php';
		require_once __DIR__ . '/../includes/class-nextinator-content-exporter.php';
		require_once __DIR__ . '/../includes/class-nextinator-counts.php';
	}

	/**
	 * Equal counts need no message. Kinds without items can be left out.
	 */
	public function test_equal_counts(): void {
		$this->assertSame(
			array(),
			Nextinator_Counts::describe_differences(
				array(
					'tags'          => 0,
					'posts.publish' => 3,
				),
				array( 'posts.publish' => 3 )
			)
		);
	}

	/**
	 * Lost and extra items are both reported.
	 */
	public function test_different_counts(): void {
		$this->assertSame(
			array(
				'WordPress has 3 posts with the status "draft", but the package has 2.',
				'WordPress has 1 categories, but the package has 0.',
				'WordPress has 0 tags, but the package has 4.',
			),
			Nextinator_Counts::describe_differences(
				array(
					'posts.draft' => 3,
					'categories'  => 1,
				),
				array(
					'posts.draft' => 2,
					'tags'        => 4,
				)
			)
		);
	}

	/**
	 * The manifest needs every count, also the ones that are 0.
	 */
	public function test_manifest_has_every_count(): void {
		$schema = json_decode( file_get_contents( __DIR__ . '/../../format/schema/v1.json' ), true );
		$counts = $schema['$defs']['manifest']['properties']['counts'];
		$actual = Nextinator_Counts::for_manifest( array( 'pages.private' => 2 ) );

		$this->assertSame( $counts['required'], array_keys( $actual ) );
		$this->assertSame( $counts['properties']['pages']['required'], array_keys( $actual['pages'] ) );
		$this->assertSame( 2, $actual['pages']['private'] );
		$this->assertSame( 0, $actual['posts']['private'] );
	}
}
