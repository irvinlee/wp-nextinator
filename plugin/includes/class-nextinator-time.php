<?php
/**
 * Times in the export format.
 *
 * @package Nextinator
 */

/**
 * Converts the times that WordPress stores.
 */
final class Nextinator_Time {

	/**
	 * Converts a time from the database, which must be in UTC.
	 *
	 * @param string $time Such as `2026-03-01 08:00:00`.
	 * @return string|null Such as `2026-03-01T08:00:00Z`. Null if it isn't a real time, such as WordPress's `0000-00-00 00:00:00`.
	 */
	public static function from_mysql( string $time ): ?string {
		$parsed = DateTimeImmutable::createFromFormat( '!Y-m-d H:i:s', $time, new DateTimeZone( 'UTC' ) );
		if ( ! $parsed || $parsed->format( 'Y-m-d H:i:s' ) !== $time ) {
			return null;
		}
		return $parsed->format( 'Y-m-d\TH:i:s\Z' );
	}
}
