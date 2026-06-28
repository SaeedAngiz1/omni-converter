/**
 * Default file-size cap. Picked conservatively so client-side image conversion
 * stays snappy on typical laptops; raise if you wire server-side fallback.
 */
export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
