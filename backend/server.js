const http = require('http');
const url = require('url');

// Simple mock classifier with specific keyword requirements
function classifyFeedback(text) {
    const lowerText = text.toLowerCase().trim();
    
    // Concern: confusing, bad, sad
    const concernKeywords = ['confusing', 'bad', 'sad'];
    
    // Appreciation: great, good, delighted
    const appreciationKeywords = ['great', 'good', 'delighted'];
    
    // Suggestion: could, can, would, will
    const suggestionKeywords = ['could', 'can', 'would', 'will'];
    
    // Check for concern keywords
    const hasConcern = concernKeywords.some(keyword => lowerText.includes(keyword));
    
    // Check for appreciation keywords
    const hasAppreciation = appreciationKeywords.some(keyword => lowerText.includes(keyword));
    
    // Check for suggestion keywords
    const hasSuggestion = suggestionKeywords.some(keyword => lowerText.includes(keyword));
    
    // Return category based on matches
    if (hasConcern) {
        return "Concern";
    } else if (hasAppreciation) {
        return "Appreciation";
    } else if (hasSuggestion) {
        return "Suggestion";
    }
    
    // Return null if no keywords found (we'll handle alert in frontend)
    return null;
}

const server = http.createServer((req, res) => {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Content-Type', 'application/json');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const feedbacks = data.feedbacks || [];

                const results = feedbacks.map(feedback => ({
                    feedback: feedback,
                    category: classifyFeedback(feedback)
                }));

                res.writeHead(200);
                res.end(JSON.stringify(results));
            } catch (error) {
                res.writeHead(400);
                res.end(JSON.stringify({ error: 'Invalid request' }));
            }
        });
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`Mock backend server running at http://localhost:${PORT}`);
    console.log('Ready to receive feedback classification requests from the frontend');
});
