<?php
header('Content-Type: application/json; charset=UTF-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed.']);
    exit;
}

if (!empty($_POST['website'] ?? '')) {
    echo json_encode(['ok' => true, 'message' => 'Thank you for subscribing!']);
    exit;
}

$email = trim($_POST['email'] ?? '');
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Please enter a valid email address.']);
    exit;
}

$safeEmail = str_replace(["\r", "\n"], '', $email);
$to        = 'Info@chockieganache.com';
$subject   = 'New Newsletter Subscriber - Chockie Ganache';
$body      = "New subscriber email: $safeEmail\n";
$headers   = "From: Chockie Ganache Website <noreply@chockieganache.com>\r\nContent-Type: text/plain; charset=UTF-8\r\n";

@mail($to, $subject, $body, $headers);

echo json_encode([
    'ok' => true,
    'message' => 'Welcome to the Chockie Ganache Circle! Thank you for subscribing.'
]);
