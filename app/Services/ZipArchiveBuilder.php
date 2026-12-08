<?php

namespace App\Services;

class ZipArchiveBuilder
{
    /**
     * Build a standard PKZIP binary archive from an array of files.
     *
     * Uses store method (0) which requires no ext-zip extension and avoids
     * wasted re-compression on already-compressed JPEG/PNG/WebP images.
     *
     * @param  list<array{name: string, contents: string}>  $entries
     */
    public function build(array $entries): string
    {
        $localFileRecords = '';
        $centralDirectory = '';
        $offset = 0;

        foreach ($entries as $entry) {
            $name = str_replace('\\', '/', ltrim($entry['name'], '/'));
            $data = $entry['contents'];
            $size = strlen($data);
            $crc = crc32($data) & 0xFFFFFFFF;
            $nameLength = strlen($name);

            $localHeader = pack(
                'VvvvvvVVVvv',
                0x04034B50, // Local file header signature
                20,         // Version needed to extract (2.0)
                0x0800,     // General purpose bit flag (UTF-8 filename)
                0,          // Compression method (0 = Store)
                0,          // Last mod file time
                0,          // Last mod file date
                $crc,       // CRC-32
                $size,      // Compressed size
                $size,      // Uncompressed size
                $nameLength,
                0,          // Extra field length
            );

            $localFileRecords .= $localHeader.$name.$data;

            $centralHeader = pack(
                'VvvvvvvVVVvvvvvVV',
                0x02014B50, // Central file header signature
                20,         // Version made by
                20,         // Version needed to extract
                0x0800,     // General purpose bit flag (UTF-8 filename)
                0,          // Compression method (0 = Store)
                0,          // Last mod file time
                0,          // Last mod file date
                $crc,       // CRC-32
                $size,      // Compressed size
                $size,      // Uncompressed size
                $nameLength,
                0,          // Extra field length
                0,          // File comment length
                0,          // Disk number start
                0,          // Internal file attributes
                0,          // External file attributes
                $offset,    // Relative offset of local header
            );

            $centralDirectory .= $centralHeader.$name;
            $offset += strlen($localHeader) + $nameLength + $size;
        }

        $entryCount = count($entries);
        $centralSize = strlen($centralDirectory);

        $endOfCentralDirectory = pack(
            'VvvvvVVv',
            0x06054B50,   // End of central dir signature
            0,            // Number of this disk
            0,            // Disk where central directory starts
            $entryCount,  // Entries on this disk
            $entryCount,  // Total entries
            $centralSize, // Size of central directory
            $offset,      // Offset of start of central directory
            0,            // ZIP file comment length
        );

        return $localFileRecords.$centralDirectory.$endOfCentralDirectory;
    }
}
