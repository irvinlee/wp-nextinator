<?php
/**
 * Exports the site, and compares the package with the database.
 *
 * Run inside a wordpress:cli container:
 *   wp eval-file /scripts/check-export.php <empty folder>
 *
 * The comparison reads the database with its own queries, so a mistake in the
 * plugin can't hide itself. The site isn't changed.
 */

[ $folder ] = $args;

$failures = [];
$expect   = static function ( string $what, $expected, $actual ) use ( &$failures ): void {
	if ( $expected !== $actual ) {
		$failures[] = "$what: expected " . wp_json_encode( $expected ) . ', got ' . wp_json_encode( $actual );
	}
};
$stop_if_wrong = static function () use ( &$failures ): void {
	if ( $failures ) {
		WP_CLI::error( "The package is wrong:\n  " . implode( "\n  ", $failures ) );
	}
};
$query    = static function ( string $sql ): array {
	return $GLOBALS['wpdb']->get_results( str_replace( '{p}', $GLOBALS['wpdb']->prefix, $sql ) );
};
$checksum = static function () use ( $query ): array {
	return $query( 'CHECKSUM TABLE {p}posts, {p}postmeta, {p}terms, {p}term_taxonomy, {p}term_relationships, {p}users, {p}usermeta, {p}comments' );
};
$read     = static function ( string $path ) use ( $folder ) {
	return json_decode( file_get_contents( "$folder/$path" ), true, 512, JSON_THROW_ON_ERROR );
};
$ids_in   = static function ( string $name ) use ( $folder ): array {
	$ids = array_map( static fn( $file ) => (int) basename( $file, '.json' ), glob( "$folder/$name/*.json" ) );
	sort( $ids );
	return $ids;
};
$column   = static function ( array $rows ): array {
	return array_map( static fn( $row ) => (int) $row->id, $rows );
};

$before = $checksum();
// A small batch size, so that every site needs several batches.
Nextinator_Export::run( $folder, 2 );
$expect( 'The site after the export', wp_json_encode( $before ), wp_json_encode( $checksum() ) );

/* ---------- Posts and pages ---------- */

$exported = "p.post_type IN ('post', 'page') AND p.post_status NOT IN ('trash', 'auto-draft', 'inherit')";
foreach ( [ 'post', 'page' ] as $type ) {
	$expect( "{$type}s", $column( $query( "SELECT p.ID AS id FROM {p}posts p WHERE $exported AND p.post_type = '$type' ORDER BY p.ID" ) ), $ids_in( "{$type}s" ) );
}
$stop_if_wrong();

$statuses = [];
foreach ( $query( "SELECT p.*, t.id AS thumbnail, a.ID AS author_id, parent.ID AS parent_id
	FROM {p}posts p
	LEFT JOIN {p}postmeta m ON m.post_id = p.ID AND m.meta_key = '_thumbnail_id'
	LEFT JOIN (SELECT ID AS id FROM {p}posts WHERE post_type = 'attachment') t ON t.id = m.meta_value
	LEFT JOIN {p}users a ON a.ID = p.post_author
	LEFT JOIN {p}posts parent ON parent.ID = p.post_parent
	WHERE $exported ORDER BY p.ID" ) as $row ) {
	$type    = $row->post_type;
	$path    = "{$type}s/$row->ID.json";
	$item    = $read( $path );
	$utc     = static fn( string $time ): ?string => '0000-00-00 00:00:00' === $time ? null : str_replace( ' ', 'T', $time ) . 'Z';
	$number  = static fn( $value ): ?int => null === $value ? null : (int) $value;
	$comment = $query( "SELECT COUNT(*) AS total FROM {p}comments WHERE comment_post_ID = $row->ID AND comment_approved = '1'" )[0]->total;

	$statuses[ $type ][ $row->post_status ][] = $row->post_name;
	$expect( "$path id", (int) $row->ID, $item['id'] );
	$expect( "$path status", $row->post_status, $item['status'] );
	$expect( "$path isPasswordProtected", '' !== $row->post_password, $item['isPasswordProtected'] );
	$expect( "$path title", $row->post_title, $item['title'] );
	$expect( "$path slug", $row->post_name, $item['slug'] );
	$expect( "$path excerpt", $row->post_excerpt, $item['excerpt'] );
	$expect( "$path content", $row->post_content, $item['content'] );
	$expect( "$path publishedAt", $utc( $row->post_date_gmt ), $item['publishedAt'] );
	$expect( "$path modifiedAt", $utc( $row->post_modified_gmt ), $item['modifiedAt'] );
	$expect( "$path author", $number( $row->author_id ), $item['author'] );
	$expect( "$path featuredImage", $number( $row->thumbnail ), $item['featuredImage'] );
	$expect( "$path commentCount", (int) $comment, $item['commentCount'] );
	$expect( "$path pageCount", substr_count( $row->post_content, '<!--nextpage-->' ) + 1, $item['pageCount'] );
	if ( 'page' === $type ) {
		$expect( "$path parent", $number( $row->parent_id ), $item['parent'] );
		$expect( "$path order", (int) $row->menu_order, $item['order'] );
		continue;
	}
	foreach ( [ 'categories' => 'category', 'tags' => 'post_tag' ] as $field => $taxonomy ) {
		$terms = $query( "SELECT tt.term_id AS id FROM {p}term_relationships r JOIN {p}term_taxonomy tt USING (term_taxonomy_id) WHERE r.object_id = $row->ID AND tt.taxonomy = '$taxonomy' ORDER BY tt.term_id" );
		$expect( "$path $field", $column( $terms ), $item[ $field ] );
	}
	$expect( "$path isSticky", in_array( (int) $row->ID, array_map( 'intval', get_option( 'sticky_posts' ) ), true ), $item['isSticky'] );
}
// The test content must have every case, or the checks above prove too little.
$expect( 'Special posts', [ [ 'summer-hours' ], [ 'how-to-slice-rye' ] ], [ $statuses['post']['future'] ?? [], $statuses['post']['pending'] ?? [] ] );
$expect( 'Private pages', [ 'staff-notes' ], $statuses['page']['private'] ?? [] );
$expect( 'Password-protected posts', '1', $query( "SELECT COUNT(*) AS total FROM {p}posts p WHERE $exported AND p.post_password <> ''" )[0]->total );

/* ---------- Categories, tags and authors ---------- */

foreach ( [ 'categories' => 'category', 'tags' => 'post_tag' ] as $name => $taxonomy ) {
	$rows = $query( "SELECT t.term_id AS id, t.name, t.slug, tt.description, tt.parent FROM {p}terms t JOIN {p}term_taxonomy tt USING (term_id) WHERE tt.taxonomy = '$taxonomy' ORDER BY t.term_id" );
	$expect( $name, $column( $rows ), $ids_in( $name ) );
	foreach ( $rows as $row ) {
		$wanted = [ 'id' => (int) $row->id, 'name' => str_replace( '&amp;', '&', $row->name ), 'slug' => $row->slug, 'description' => $row->description ];
		if ( 'category' === $taxonomy ) {
			$wanted['parent'] = '0' === $row->parent ? null : (int) $row->parent;
		}
		$expect( "$name/$row->id.json", $wanted, $read( "$name/$row->id.json" ) );
	}
}

$authors = $query( "SELECT DISTINCT u.ID AS id, u.display_name FROM {p}users u JOIN {p}posts p ON p.post_author = u.ID WHERE $exported ORDER BY u.ID" );
$expect( 'authors', $column( $authors ), $ids_in( 'authors' ) );
foreach ( $authors as $row ) {
	$author = $read( "authors/$row->id.json" );
	$expect( "authors/$row->id.json fields", [ 'id', 'name', 'bio' ], array_keys( $author ) );
	$expect( "authors/$row->id.json name", str_replace( '&amp;', '&', $row->display_name ), $author['name'] );
}

/* ---------- Private data, and what is reported ---------- */

$all = '';
foreach ( new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $folder, FilesystemIterator::SKIP_DOTS ) ) as $file ) {
	$all .= file_get_contents( $file );
	$expect( "Permissions of $file", '600', decoct( $file->getPerms() & 0777 ) );
}
foreach ( $query( 'SELECT user_email, user_pass FROM {p}users' ) as $user ) {
	$expect( 'An email address in the package', false, strpos( $all, $user->user_email ) );
	$expect( 'A password hash in the package', false, strpos( $all, $user->user_pass ) );
}
foreach ( [ 'pim-local-login', 'flour-local-only', 'In the trash.' ] as $secret ) {
	$expect( "\"$secret\" in the package", false, strpos( $all, $secret ) );
}
$expect(
	'problems.json',
	[ 'The author of "The old oven" no longer exists.', 'The featured image of "The old oven" no longer exists.' ],
	array_column( $read( 'problems.json' ), 'message' )
);

$stop_if_wrong();
WP_CLI::success( 'The package matches the database' );
