<?php
/**
 * The folder that an export is written to.
 *
 * @package Nextinator
 */

/**
 * Writes the files of one export package, and keeps its counts and problems. See format/README.md.
 */
final class Nextinator_Package {

	private const JSON_FLAGS = JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION;

	private const FOLDERS = array(
		'post'     => 'posts',
		'page'     => 'pages',
		'category' => 'categories',
		'tag'      => 'tags',
		'author'   => 'authors',
	);

	/**
	 * The package's folder, without a slash at the end.
	 *
	 * @var string
	 */
	private $folder;

	/**
	 * Writes the files.
	 *
	 * @var WP_Filesystem_Direct
	 */
	private $files;

	/**
	 * How many items were added, by name in the manifest.
	 *
	 * @var array<string, int>
	 */
	private $counts = array();

	/**
	 * What couldn't be exported, as in problems.json.
	 *
	 * @var array<int, array<string, mixed>>
	 */
	private $problems = array();

	/**
	 * Starts a package in an empty folder.
	 *
	 * @param string $folder Where to write it. Visitors must not be able to open it.
	 */
	public function __construct( string $folder ) {
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-base.php';
		require_once ABSPATH . 'wp-admin/includes/class-wp-filesystem-direct.php';

		$this->folder = untrailingslashit( $folder );
		$this->files  = new WP_Filesystem_Direct( null );
	}

	/**
	 * Adds a post, page, category, tag or author.
	 *
	 * @param string               $kind The kind of item, such as `post`.
	 * @param array<string, mixed> $data Its fields, including `id`.
	 */
	public function add_item( string $kind, array $data ): void {
		$folder = self::FOLDERS[ $kind ];
		$this->write_json( "$folder/{$data['id']}.json", $data );

		$counted                  = isset( $data['status'] ) ? "$folder.{$data['status']}" : $folder;
		$this->counts[ $counted ] = ( $this->counts[ $counted ] ?? 0 ) + 1;
	}

	/**
	 * Lists something that couldn't be exported.
	 *
	 * @param string                                   $kind    The kind of problem, as the format names it.
	 * @param string                                   $message What went wrong, in one English sentence.
	 * @param array<int, array{kind: string, id: int}> $used_by The items that it affects.
	 */
	public function add_problem( string $kind, string $message, array $used_by = array() ): void {
		$this->problems[] = array(
			'kind'    => $kind,
			'message' => $message,
			'item'    => null,
			'usedBy'  => $used_by,
			'url'     => null,
		);
	}

	/**
	 * How many items were added.
	 *
	 * @return array<string, int> By name in the manifest, such as `tags` or `posts.draft`.
	 */
	public function get_counts(): array {
		return $this->counts;
	}

	/**
	 * Writes the problems and the manifest. Call it after everything was added.
	 *
	 * @param array<string, mixed> $manifest The manifest without its counts.
	 */
	public function finish( array $manifest ): void {
		$this->write_json( 'problems.json', $this->problems );
		$this->write_json( 'manifest.json', $manifest + array( 'counts' => Nextinator_Counts::for_manifest( $this->counts ) ) );
	}

	/**
	 * Writes one JSON file that only the web server's user can read.
	 *
	 * @param string $path Where it goes in the package.
	 * @param array  $data Its contents.
	 * @throws RuntimeException If the file can't be written.
	 */
	private function write_json( string $path, array $data ): void {
		$file = "$this->folder/$path";
		$json = wp_json_encode( $data, self::JSON_FLAGS );

		if ( false === $json || ! wp_mkdir_p( dirname( $file ) ) || ! $this->files->put_contents( $file, "$json\n", 0600 ) ) {
			throw new RuntimeException( sprintf( 'Could not write %s to the export package.', esc_html( $path ) ) );
		}
	}
}
