<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = isset($_POST['name']) ? trim($_POST['name']) : '';
    $email = isset($_POST['email']) ? trim($_POST['email']) : '';
    $phone = isset($_POST['phone']) ? trim($_POST['phone']) : '';
    $category = isset($_POST['category']) ? trim($_POST['category']) : '';
    $subcategory = isset($_POST['subcategory']) ? trim($_POST['subcategory']) : '';
    $message = isset($_POST['message']) ? trim($_POST['message']) : '';

    // Validation
    if (empty($name) || empty($email) || empty($message)) {
        echo json_encode(['status' => 'error', 'message' => 'Name, Email, and Message are required.']);
        exit;
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid email address.']);
        exit;
    }

    // Email configuration
    $to = "support@bondbyte.in";
    $subject = "New Inquiry from " . $name . " - DeepPockets Investments Contact Form";

    // Email body
    $email_body = "You have received a new message from your website contact form.\n\n";
    $email_body .= "Name: " . $name . "\n";
    $email_body .= "Email: " . $email . "\n";
    $email_body .= "Phone: " . $phone . "\n";
    $email_body .= "Category: " . ucfirst($category) . "\n";
    if (!empty($subcategory)) {
        $email_body .= "Subcategory: " . ucfirst(str_replace('-', ' ', $subcategory)) . "\n";
    }
    $email_body .= "\nMessage:\n" . $message . "\n";

    // Email headers
    $headers = "From: " . $name . " <" . $email . ">\r\n";
    $headers .= "Reply-To: " . $email . "\r\n";
    $headers .= "X-Mailer: PHP/" . phpversion();

    // Send email to support
    if (mail($to, $subject, $email_body, $headers)) {

        // --- Auto-Reply to User ---
        $user_reply_subject = "Thank you for contacting DeepPockets Investments";
        $user_reply_body = "Dear " . $name . ",\n\n";
        $user_reply_body .= "Thank you for reaching out to us regarding your inquiry about " . ucfirst($category) . ".\n\n";
        $user_reply_body .= "We have received your message and our team will get back to you shortly.\n\n";
        $user_reply_body .= "Best Regards,\n";
        $user_reply_body .= "DeepPockets Investments Team\n";
        $user_reply_body .= "deeppocketsinvestment07@gmail.com"; // Or your preferred contact info

        $user_reply_headers = "From: DeepPockets Investments <deeppocketsinvestment07@gmail.com>\r\n";
        $user_reply_headers .= "Reply-To: deeppocketsinvestment07@gmail.com\r\n";
        $user_reply_headers .= "X-Mailer: PHP/" . phpversion();

        // Send auto-reply (silently fail if it doesn't work to not affect the main response)
        @mail($email, $user_reply_subject, $user_reply_body, $user_reply_headers);

        echo json_encode(['status' => 'success', 'message' => 'Message sent successfully!']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to send message. Please try again later.']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
}
?>