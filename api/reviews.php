<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$reviewsFile = '../reviews.json';

// Ensure the reviews file exists
if (!file_exists($reviewsFile)) {
    file_put_contents($reviewsFile, '[]');
}

try {
    switch ($_SERVER['REQUEST_METHOD']) {
        case 'GET':
            // Get all reviews
            $reviews = json_decode(file_get_contents($reviewsFile), true);
            if ($reviews === null) {
                $reviews = [];
            }
            echo json_encode($reviews);
            break;
            
        case 'POST':
            // Add a new review
            $input = json_decode(file_get_contents('php://input'), true);
            
            if (!$input) {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid JSON data']);
                exit();
            }
            
            // Validate required fields
            if (!isset($input['name']) || !isset($input['rating']) || !isset($input['text'])) {
                http_response_code(400);
                echo json_encode(['error' => 'Missing required fields: name, rating, text']);
                exit();
            }
            
            // Get existing reviews
            $reviews = json_decode(file_get_contents($reviewsFile), true);
            if ($reviews === null) {
                $reviews = [];
            }
            
            // Add timestamp if not provided
            if (!isset($input['date'])) {
                $input['date'] = date('Y-m-d H:i:s');
            }
            
            // Add the new review to the beginning of the array
            array_unshift($reviews, $input);
            
            // Save back to file
            if (file_put_contents($reviewsFile, json_encode($reviews, JSON_PRETTY_PRINT))) {
                echo json_encode(['success' => true, 'message' => 'Review added successfully']);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to save review']);
            }
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Server error: ' . $e->getMessage()]);
}
?>