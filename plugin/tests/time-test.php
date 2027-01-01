<?php
/**
 * Tests for times.
 *
 * @package Nextinator
 */

use PHPUnit\Framework\TestCase;

/**
 * Checks how stored times are converted.
 */
final class Time_Test extends TestCase {

	/**
	 * Loads the class without WordPress.
	 */
	public static function setUpBeforeClass(): void {
		require_once __DIR__ . '/../includes/class-nextinator-time.php';
	}

	/**
	 * Only real times are converted.
	 *
	 * @dataProvider provide_times
	 *
	 * @param string      $stored   The stored time.
	 * @param string|null $expected The time in the package.
	 */
	public function test_from_mysql( string $stored, ?string $expected ): void {
		$this->assertSame( $expected, Nextinator_Time::from_mysql( $stored ) );
	}

	/**
	 * Times as WordPress stores them.
	 *
	 * @return array<string, array{string, string|null}>
	 */
	public function provide_times(): array {
		return array(
			'a normal time'       => array( '2026-03-01 08:05:09', '2026-03-01T08:05:09Z' ),
			'no time'             => array( '0000-00-00 00:00:00', null ),
			'empty'               => array( '', null ),
			'a day without month' => array( '2026-00-10 08:00:00', null ),
			'not in the calendar' => array( '2026-02-31 08:00:00', null ),
		);
	}
}
