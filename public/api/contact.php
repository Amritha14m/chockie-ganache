<?php
header('Content-Type: application/json; charset=UTF-8');

// Configurable recipient email
$RECIPIENT_EMAIL = 'Info@chockieganache.com';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

// Honeypot spam check
if (!empty($_POST['website'] ?? '')) {
    echo json_encode(['ok' => true, 'message' => 'Thank you for your enquiry.']);
    exit;
}

$name            = trim(strip_tags($_POST['name'] ?? ''));
$email           = trim($_POST['email'] ?? '');
$phone           = trim(strip_tags($_POST['phone'] ?? ''));
$type            = trim(strip_tags($_POST['type'] ?? 'General Enquiry'));
$productInterest = trim(strip_tags($_POST['productInterest'] ?? ''));
$message         = trim(strip_tags($_POST['message'] ?? ''));

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || $phone === '' || $message === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please complete all required fields with a valid email address.']);
    exit;
}

// Prevent email header injection
$safeEmail = str_replace(["\r", "\n"], '', $email);
$safeName  = str_replace(["\r", "\n"], '', $name);

$subject = "New Website Enquiry ($type) - $safeName";
$body    = "Name: $safeName\nEmail: $safeEmail\nPhone: $phone\nEnquiry Type: $type\n";
if ($productInterest !== '') {
    $body .= "Product of Interest: $productInterest\n";
}
$body .= "\nMessage:\n$message\n";

$headers = "From: Chockie Ganache Website <noreply@chockieganache.com>\r\nReply-To: $safeEmail\r\nContent-Type: text/plain; charset=UTF-8\r\n";

$sent = @mail($RECIPIENT_EMAIL, $subject, $body, $headers);

if (!$sent) {
    http_response_code(500);
    echo json_encode([
        'ok' => false,
        'message' => 'Server mail delivery failed. Please send your enquiry via WhatsApp at +91-9035405857.'
    ]);
    exit;
}

echo json_encode([
    'ok' => true,
    'message' => 'Thank you! Your enquiry has been sent to our team. We will reply shortly.'
]);
