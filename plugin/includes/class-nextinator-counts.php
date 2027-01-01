<?php
/**
 * The item counts of a package.
 *
 * @package Nextinator
 */

/**
 * Compares counts, and gives them the shape that the manifest needs.
 */
final class Nextinator_Counts {

	private const WITH_STATUS = array( 'posts', 'pages' );

	private const WITHOUT_STATUS = array( 'categories', 'tags', 'authors', 'media', 'menus', 'elementorTemplates', 'reusableBlocks' );

	/**
	 * Every count that the manifest needs. Kinds without items are 0.
	 *
	 * @param array<string, int> $counts Counts by name, such as `tags` or `posts.draft`.
	 * @return array<string, int|array<string, int>>
	 */
	public static function for_manifest( array $counts ): array {
		$all = array();
		foreach ( self::WITH_STATUS as $name ) {
			foreach ( Nextinator_Content_Exporter::STATUSES as $status ) {
				$all[ $name ][ $status ] = $counts[ "$name.$status" ] ?? 0;
			}
		}
		foreach ( self::WITHOUT_STATUS as $name ) {
			$all[ $name ] = $counts[ $name ] ?? 0;
		}
		return $all;
	}

	/**
	 * Describes each count that differs, in one English sentence.
	 *
	 * @param array<string, int> $in_wordpress What WordPress has.
	 * @param array<string, int> $in_package   What the package has.
	 * @return string[]
	 */
	public static function describe_differences( array $in_wordpress, array $in_package ): array {
		$messages = array();
		foreach ( $in_wordpress + $in_package as $name => $unused ) {
			$expected = $in_wordpress[ $name ] ?? 0;
			$actual   = $in_package[ $name ] ?? 0;
			if ( $expected !== $actual ) {
				list( $items, $status ) = explode( '.', "$name." );
				$label                  = '' === $status ? $items : "$items with the status \"$status\"";
				$messages[]             = "WordPress has $expected $label, but the package has $actual.";
			}
		}
		return $messages;
	}
}
