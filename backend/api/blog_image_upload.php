<?php
/**
 * Stores an image used inside a blog post and returns { url }.
 *
 * POST multipart "image": an uploaded file.
 * POST "url": an image pasted from Google Docs. Those links expire, so the image is copied here.
 */
require_once __DIR__ . '/admin_auth.php';

const BLOG_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    blog_json(['error' => 'Method not allowed'], 405);
}

function blog_fetch_google_image(string $url): string
{
    // Only Google's image host is allowed, so this cannot be used to reach other servers.
    $parts = parse_url($url);
    $host = strtolower($parts['host'] ?? '');
    if (
        ($parts['scheme'] ?? '') !== 'https' ||
        isset($parts['user']) || isset($parts['port']) ||
        !preg_match('/^[a-z0-9-]+\.googleusercontent\.com$/', $host)
    ) {
        blog_json(['error' => 'Only Google Docs image links can be copied'], 400);
    }

    $data = '';
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
        CURLOPT_FOLLOWLOCATION => false,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_WRITEFUNCTION => function ($handle, $chunk) use (&$data) {
            $data .= $chunk;
            return strlen($data) > BLOG_IMAGE_MAX_BYTES ? 0 : strlen($chunk);
        }
    ]);
    $ok = curl_exec($curl);
    $status = curl_getinfo($curl, CURLINFO_RESPONSE_CODE);

    if (strlen($data) > BLOG_IMAGE_MAX_BYTES) {
        blog_json(['error' => 'Image must be 5MB or less'], 400);
    }
    if (!$ok || $status !== 200) {
        blog_json(['error' => 'Could not copy the image from Google Docs'], 502);
    }
    return $data;
}

try {
    admin_require_user();

    if (!empty($_POST['url'])) {
        $data = blog_fetch_google_image((string) $_POST['url']);
    } else {
        $file = $_FILES['image'] ?? null;
        $error = $file['error'] ?? UPLOAD_ERR_NO_FILE;
        if ($error === UPLOAD_ERR_INI_SIZE || ($file['size'] ?? 0) > BLOG_IMAGE_MAX_BYTES) {
            blog_json(['error' => 'Image must be 5MB or less'], 400);
        }
        if ($error !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
            blog_json(['error' => 'Image upload failed'], 400);
        }
        $data = file_get_contents($file['tmp_name']);
    }

    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif'
    ];
    $mime = (new finfo(FILEINFO_MIME_TYPE))->buffer($data);
    if (!isset($allowed[$mime]) || @getimagesizefromstring($data) === false) {
        blog_json(['error' => 'Only JPG, PNG, WebP or GIF images are allowed'], 400);
    }

    $name = 'post_' . time() . '_' . bin2hex(random_bytes(8)) . '.' . $allowed[$mime];
    if (file_put_contents(blog_upload_dir() . '/' . $name, $data) !== strlen($data)) {
        blog_json(['error' => 'Unable to save the image'], 500);
    }

    blog_json(['url' => cms_public_upload_url('uploads/blogs/' . $name)], 201);
} catch (Throwable $e) {
    error_log('blog_image_upload: ' . $e->getMessage());
    blog_json(['error' => 'Unable to save the image'], 500);
}
