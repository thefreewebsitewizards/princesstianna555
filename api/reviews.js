const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const querystring = require('querystring');

const PORT = 8001;
const REVIEWS_FILE = path.join(__dirname, '..', 'reviews.json');

// Ensure reviews file exists
if (!fs.existsSync(REVIEWS_FILE)) {
    fs.writeFileSync(REVIEWS_FILE, '[]');
}

const server = http.createServer((req, res) => {
    // Set CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json');

    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    const parsedUrl = url.parse(req.url, true);
    
    if (parsedUrl.pathname === '/api/reviews') {
        if (req.method === 'GET') {
            // Get all reviews
            try {
                const reviews = JSON.parse(fs.readFileSync(REVIEWS_FILE, 'utf8'));
                res.writeHead(200);
                res.end(JSON.stringify(reviews));
            } catch (error) {
                res.writeHead(500);
                res.end(JSON.stringify({ error: 'Failed to read reviews' }));
            }
        } else if (req.method === 'POST') {
            // Add a new review
            let body = '';
            req.on('data', chunk => {
                body += chunk.toString();
            });
            
            req.on('end', () => {
                try {
                    const reviewData = JSON.parse(body);
                    
                    // Validate required fields
                    if (!reviewData.name || !reviewData.rating || !reviewData.text) {
                        res.writeHead(400);
                        res.end(JSON.stringify({ error: 'Missing required fields: name, rating, text' }));
                        return;
                    }
                    
                    // Validate rating is between 1-5
                    const rating = parseInt(reviewData.rating);
                    if (isNaN(rating) || rating < 1 || rating > 5) {
                        res.writeHead(400);
                        res.end(JSON.stringify({ error: 'Rating must be between 1 and 5' }));
                        return;
                    }
                    
                    // Format the review data
                    const formattedReview = {
                        name: reviewData.name.trim(),
                        rating: rating,
                        text: reviewData.text.trim(),
                        profileImage: reviewData.profileImage || null,
                        date: new Date().toLocaleDateString('en-US', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        }),
                        id: Date.now().toString() // Add unique ID for each review
                    };
                    
                    // Get existing reviews
                    const reviews = JSON.parse(fs.readFileSync(REVIEWS_FILE, 'utf8'));
                    
                    // Check for duplicates to prevent the same review from being added multiple times
                    const isDuplicate = reviews.some(review => 
                        review.name.toLowerCase() === formattedReview.name.toLowerCase() && 
                        review.text === formattedReview.text &&
                        review.rating === formattedReview.rating
                    );
                    
                    if (isDuplicate) {
                        res.writeHead(409); // Conflict status code
                        res.end(JSON.stringify({ 
                            error: 'Duplicate review detected',
                            message: 'A similar review from this user already exists'
                        }));
                        return;
                    }
                    
                    // Add new review to the beginning
                    reviews.unshift(formattedReview);
                    
                    // Save back to file
                    fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2));
                    
                    res.writeHead(200);
                    res.end(JSON.stringify({ 
                        success: true, 
                        message: 'Review added successfully',
                        review: formattedReview 
                    }));
                } catch (error) {
                    res.writeHead(400);
                    res.end(JSON.stringify({ error: 'Invalid JSON data' }));
                }
            });
        } else {
            res.writeHead(405);
            res.end(JSON.stringify({ error: 'Method not allowed' }));
        }
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

server.listen(PORT, () => {
    console.log(`Reviews API server running on http://localhost:${PORT}`);
});