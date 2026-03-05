const bodyParser = require('body-parser');
const app = require('express')();
let session = require('express-session');
let CASAuthentication = require('cas-authentication');
const crypto = require('crypto');
const mysql = require('mysql2/promise');
const xss = require('xss');
var cors = require('cors')
const dotenv = require('dotenv');
const { OAuth2Client } = require('google-auth-library');
const axios = require('axios');

dotenv.config();

let secret = crypto.randomBytes(64).toString('hex');

// Use environment-based URLs with proper localhost defaults for development
const FRONTEND = process.env.FRONTEND || (process.env.NODE_ENV === 'production'
    ? 'https://tickets-felicity.iiit.ac.in'
    : 'http://localhost:3002');

const BACKEND = process.env.BACKEND || (process.env.NODE_ENV === 'production'
    ? 'https://tickets-felicity.iiit.ac.in'
    : 'http://localhost:8082');

const MYSQLPASS = process.env.MYSQL_PASSWORD || '23u4eioqdhjkans123#$&$njD';

console.log('🚀 Server Configuration:');
console.log('   NODE_ENV:', process.env.NODE_ENV || 'development');
console.log('   FRONTEND:', FRONTEND);
console.log('   BACKEND:', BACKEND);
console.log('   MySQL User: root');
console.log('');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: MYSQLPASS,
    database: 'ticketing',
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 1000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
});

const clubs = [
    // 'hacking.club@students.iiit.ac.in',
    // 'astronauticsclub@students.iiit.ac.in',
    // 'roboticsclub@students.iiit.ac.in',
    // 'dsc@students.iiit.ac.in',
    // 'isaqc@students.iiit.ac.in',
    // 'osdg@students.iiit.ac.in',
    // 'programming.club@students.iiit.ac.in',
    // 'theory.group@students.iiit.ac.in',
    // 'sportsclub@students.iiit.ac.in',
    // 'film.club@students.iiit.ac.in',
    // 'decore@students.iiit.ac.in',
    // 'fhc@students.iiit.ac.in',
    // 'litclub@students.iiit.ac.in',
    // 'photography@students.iiit.ac.in',
    // 'fashion.club@students.iiit.ac.in',
    // 'skateboardingclub@students.iiit.ac.in',
    // 'artsociety@students.iiit.ac.in',
    // 'chessclub@students.iiit.ac.in',
    // 'thedancecrew@students.iiit.ac.in',
    // 'debsoc@students.iiit.ac.in',
    // 'thegamingclub@students.iiit.ac.in',
    // 'languageclub@students.iiit.ac.in',
    // 'themusicclub@students.iiit.ac.in',
    // 'quizzing@students.iiit.ac.in',
    // 'leanin-chapter@iiit.ac.in',
    // 'queer.club@students.iiit.ac.in',
    // 'sai.praneeth@students.iiit.ac.in',
    // 'umang.patel@students.iiit.ac.in',
    // 'pullepu.abhiroop@research.iiit.ac.in',
    'tiruveedula.n@students.iiit.ac.in',
    'divijh.mangtani@research.iiit.ac.in',
    'gracy.garg@students.iiit.ac.in',
    'harshita.kumari@students.iiit.ac.in',
    'satvik.rao@research.iiit.ac.in',
    'radha.rungta@students.iiit.ac.in',
    'vansh.agarwal@students.iiit.ac.in',
    'dhruv.bansal@students.iiit.ac.in',
    'aasrith.vedanaparti@students.iiit.ac.in',
    'dataarnoor.oberoi@students.iiit.ac.in',
    // 'sagar.vishwakarma@students.iiit.ac.in',
];

// CORS Configuration - Strict
app.use(cors({
    origin: FRONTEND,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    credentials: true,
    optionsSuccessStatus: 200
}));

app.use(session({
    secret: secret,
    resave: true, // Force session save on every request
    saveUninitialized: true, // Create session for every request
    name: 'connect.sid', // Use default session name
    cookie: {
        httpOnly: true,
        secure: false, // Keep disabled until SSL is properly configured
        sameSite: 'lax',
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        path: '/'
    }
}));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Remove the problematic CAS library setup - we'll implement manual CAS
// const cas = new CASAuthentication({
//     cas_url: 'https://login.iiit.ac.in/cas',
//     service_url: 'https://tickets-felicity.iiit.ac.in/api/login',
// });

const CAS_URL = 'https://login.iiit.ac.in/cas';

const client = new OAuth2Client();

// ============= SECURITY MIDDLEWARE =============

// Check if user is authenticated (CAS required)
// Check if user is authenticated (CAS required)
function requireAuth(req, res, next) {
    if (!req.session.cas_user) {
        // Don't log verify-login attempts as unauthorized
        if (req.path !== '/api/verify-login') {
            console.log('Unauthorized access attempt:', req.ip, req.path);
        }
        return res.status(401).json({
            error: 'Authentication required',
            loginUrl: `${BACKEND}/api/login`
        });
    }
    next();
}

// Check if user is a club admin
function requireClubAuth(req, res, next) {
    if (!req.session.cas_user) {
        console.log('Unauthorized access attempt:', req.ip, req.path);
        return res.status(401).json({
            error: 'Authentication required',
            loginUrl: `${BACKEND}/api/login`
        });
    }

    if (!isClub(req)) {
        console.log('Non-club user attempted admin action:', req.session.cas_user, req.path);
        return res.status(403).json({
            error: 'Admin privileges required',
            userEmail: req.session.cas_user,
            isClub: false
        });
    }
    next();
}

// Rate limiting middleware
const rateLimitMap = new Map();
function rateLimit(maxRequests = 100, windowMs = 15 * 60 * 1000) {
    return (req, res, next) => {
        const clientId = req.ip + (req.session.cas_user || 'anonymous');
        const currentTime = Date.now();

        if (!rateLimitMap.has(clientId)) {
            rateLimitMap.set(clientId, { count: 1, resetTime: currentTime + windowMs });
            return next();
        }

        const clientData = rateLimitMap.get(clientId);

        if (currentTime > clientData.resetTime) {
            rateLimitMap.set(clientId, { count: 1, resetTime: currentTime + windowMs });
            return next();
        }

        if (clientData.count >= maxRequests) {
            return res.status(429).json({ error: 'Too many requests' });
        }

        clientData.count++;
        next();
    };
}

// Apply rate limiting to all routes (increased limits)
app.use(rateLimit(1000, 15 * 60 * 1000)); // 1000 requests per 15 minutes

function isClub(req) {
    return req.session && clubs.includes(req.session.cas_user);
}

async function verifyIDToken(token) {
    try {
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        return payload['sub'];
    } catch (error) {
        console.error('Token verification failed:', error);
        throw new Error('Invalid token');
    }
}

// ============= PUBLIC ENDPOINTS (No auth required) =============

// CAS Login - Redirect to CAS login page
app.get('/api/login', async function (req, res) {
    const ticket = req.query.ticket;

    // Use dynamic BACKEND URL for CAS service
    const serviceUrl = `${BACKEND}/api/login`;

    // If there's no ticket, redirect to CAS login
    if (!ticket) {
        const encodedServiceUrl = encodeURIComponent(serviceUrl);
        const casUrl = `${CAS_URL}/login?service=${encodedServiceUrl}`;
        console.log('Redirecting to CAS:', casUrl);
        return res.redirect(casUrl);
    }

    // If there's a ticket, validate it with CAS
    try {
        console.log('Validating CAS ticket:', ticket);
        const encodedServiceUrl = encodeURIComponent(serviceUrl);
        const validateUrl = `${CAS_URL}/serviceValidate?ticket=${ticket}&service=${encodedServiceUrl}`;

        const response = await axios.get(validateUrl);
        const data = response.data;
        console.log('CAS validation response:', data);

        // Parse the XML response to extract the user email
        const emailMatch = data.match(/<cas:user>(.*?)<\/cas:user>/);
        const email = emailMatch ? emailMatch[1] : null;

        if (!email) {
            console.log('CAS authentication failed - no email found');
            return res.status(400).json({ error: 'CAS authentication failed' });
        }

        // Don't regenerate session - just reuse existing one to avoid race conditions
        // Store user in session directly
        req.session.cas_user = email;
        console.log('User authenticated:', email);
        console.log('Session after auth:', {
            sessionId: req.sessionID,
            casUser: req.session.cas_user,
            sessionData: req.session
        });

        // Save session explicitly and wait for confirmation
        req.session.save((err) => {
            if (err) {
                console.error('Session save error:', err);
                return res.status(500).json({ error: 'Session save failed' });
            }

            console.log('Session saved successfully, sessionID:', req.sessionID);
            console.log('User type:', isClub(req) ? 'club' : 'user');

            // Add a small delay to ensure session is fully propagated
            // This helps prevent race conditions where the frontend immediately
            // checks auth status before session is available
            setTimeout(() => {
                // Redirect based on user type directly to their dashboard
                const redirectUrl = isClub(req) ? '/clubdash' : '/userdash';
                console.log('Redirecting to:', FRONTEND + redirectUrl);
                res.redirect(FRONTEND + redirectUrl);
            }, 100); // 100ms delay
        });

    } catch (error) {
        console.error('CAS validation error:', error);
        return res.status(500).json({ error: 'CAS validation failed' });
    }
});

// Logout
app.get('/api/logout', function (req, res) {
    const userEmail = req.session?.cas_user;
    req.session.destroy((err) => {
        if (err) {
            console.error('Failed to destroy session:', err);
            return res.status(500).send('An error occurred during logout.');
        }
        console.log("Session destroyed successfully for:", userEmail);
        // Redirect to CAS logout URL with service parameter to specify return URL
        const returnUrl = encodeURIComponent(FRONTEND);
        return res.redirect(`https://login.iiit.ac.in/cas/logout?service=${returnUrl}`);
    });
});

// ============= READ-ONLY PUBLIC ENDPOINTS =============

// Get public events (no auth required - public information)
app.get('/api/getEvents', async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows, fields] = await conn.query('SELECT * FROM events WHERE registrationAllowed=1');
        res.json(rows);
    } catch (err) {
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get event details (no auth required - public information)
app.get('/api/event-details/', async function (req, res) {
    const conn = await pool.getConnection();
    const eventName = req.query.eventName;
    try {
        const [rows, fields] = await conn.query('SELECT * FROM events WHERE name=?', [eventName]);
        res.json(rows[0]);
    } catch (err) {
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get public tasks (no auth required - users can see available tasks)
app.get('/api/tasks', async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows] = await conn.query('SELECT * FROM tasks ORDER BY createdAt DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get leaderboard (public information)
app.get('/api/leaderboard', async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const limit = req.query.limit ? parseInt(req.query.limit) : 50;
        const [rows] = await conn.query(`
            SELECT userEmail, totalPoints, lastUpdated,
                   ROW_NUMBER() OVER (ORDER BY totalPoints DESC) as \`rank\`
            FROM user_points 
            ORDER BY totalPoints DESC 
            LIMIT ?
        `, [limit]);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// ============= AUTHENTICATION STATUS ENDPOINT =============

// Verify login status - PUBLIC ENDPOINT (no auth required to check status)
app.get('/api/verify-login', async function (req, res) {
    const logData = {
        sessionExists: !!req.session,
        casUser: req.session?.cas_user,
        sessionId: req.sessionID,
        hasCookie: !!req.headers.cookie,
        timestamp: new Date().toISOString()
    };

    console.log('Verify login called:', logData);

    // Don't log as unauthorized - this is expected behavior for checking auth status
    if (!req.session || !req.session.cas_user) {
        console.log('Not authenticated - returning login false');
        return res.json({
            login: false,
            authenticated: false,
            type: null,
            message: 'Not authenticated',
            debug: process.env.NODE_ENV === 'development' ? logData : undefined
        });
    }

    // User is authenticated
    const responseData = {
        login: true,
        authenticated: true,
        type: isClub(req) ? 'club' : 'user',
        userEmail: req.session.cas_user,
        isClub: isClub(req),
        timestamp: new Date().toISOString(),
    };

    console.log('Authenticated - returning:', responseData);
    return res.json(responseData);
});

// ============= AUTHENTICATED USER ENDPOINTS =============

// Submit event response (authenticated users only)
app.post('/api/submitResponseTmp', requireAuth, async function (req, res) {
    let { eventName, responseJson } = req.body;
    if (!responseJson) {
        return res.status(400).json({ success: false, error: "No responseJson found" });
    }

    const conn = await pool.getConnection();
    try {
        const [r, fs] = await conn.query('SELECT * FROM events WHERE name=? AND registrationAllowed=1', [eventName]);
        if (r.length === 0) {
            res.json({ success: false, error: "Event does not exist" });
            return;
        }

        const event = r[0];
        const formExpressions = JSON.parse(event.displayContent);

        for (let i in formExpressions) {
            const field = formExpressions[i];
            const value = responseJson[field.label];

            if (value === undefined) {
                res.json({ success: false, error: `${field.label} is required.` });
                conn.release();
                return;
            }

            switch (field.type) {
                case 'String':
                case 'Text':
                    if (typeof value !== 'string' || value.trim() === '') {
                        res.json({ success: false, error: `${field.label} must be a non-empty string.` });
                        conn.release();
                        return;
                    }
                    break;
                case 'Number':
                    if (isNaN(value)) {
                        res.json({ success: false, error: `${field.label} must be a valid number.` });
                        conn.release();
                        return;
                    }
                    break;
                case 'Email':
                    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailPattern.test(value)) {
                        res.json({ success: false, error: `${field.label} must be a valid email address.` });
                        conn.release();
                        return;
                    }
                    break;
                case 'Date':
                    const date = new Date(value);
                    if (isNaN(date.getTime())) {
                        res.json({ success: false, error: `${field.label} must be a valid date.` });
                        conn.release();
                        return;
                    }
                    break;
                default:
                    break;
            }
        }

        await conn.beginTransaction();
        const [rows, fields] = await conn.query(
            'INSERT INTO responses (eventName, userEmail, responseJson) VALUES (?, ?, ?)',
            [eventName, req.session.cas_user, JSON.stringify(responseJson)]
        );
        await conn.commit();
        res.json({ success: true });
    } catch (err) {
        await conn.rollback();
        console.log(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Submit task (authenticated users only)
app.post('/api/tasks/:taskId/submit', requireAuth, async function (req, res) {
    try {
        const taskId = parseInt(req.params.taskId);
        const { imageUrl, submissionDetails } = req.body;

        if (!imageUrl || !imageUrl.trim()) {
            return res.json({ success: false, error: "Image URL is required" });
        }

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Check if task exists and is active
            const [taskRows] = await conn.query('SELECT * FROM tasks WHERE id = ? AND status = "active"', [taskId]);
            if (taskRows.length === 0) {
                res.json({ success: false, error: "Task not found or inactive" });
                return;
            }

            // Check if user already submitted for this task
            const [existingSubmission] = await conn.query(
                'SELECT * FROM task_submissions WHERE taskId = ? AND userEmail = ?',
                [taskId, req.session.cas_user]
            );

            if (existingSubmission.length > 0) {
                if (existingSubmission[0].status === 'approved') {
                    res.json({ success: false, error: "Task already approved" });
                    return;
                }

                await conn.query(
                    'UPDATE task_submissions SET imageUrl = ?, submissionDetails = ?, status = "pending", submittedAt = CURRENT_TIMESTAMP WHERE id = ?',
                    [xss(imageUrl), xss(submissionDetails || ''), existingSubmission[0].id]
                );
            } else {
                await conn.query(
                    'INSERT INTO task_submissions (taskId, userEmail, imageUrl, submissionDetails) VALUES (?, ?, ?, ?)',
                    [taskId, req.session.cas_user, xss(imageUrl), xss(submissionDetails || '')]
                );
            }

            await conn.commit();
            console.log(`Task submitted: User ${req.session.cas_user} submitted task ${taskId}`);
            res.json({ success: true });
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Failed to submit task" });
    }
});

// Get user's own responses
app.get('/api/getMyResponses', requireAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows, fields] = await conn.query('SELECT * FROM responses WHERE userEmail=?', [req.session.cas_user]);
        res.json(rows);
    } catch (err) {
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get user's task submissions
app.get('/api/my-submissions', requireAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows] = await conn.query(`
            SELECT ts.*, t.title, t.description, t.points, t.category
            FROM task_submissions ts
            JOIN tasks t ON ts.taskId = t.id
            WHERE ts.userEmail = ?
            ORDER BY ts.submittedAt DESC
        `, [req.session.cas_user]);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get user's current points and rank
app.get('/api/my-points', requireAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [pointRows] = await conn.query('SELECT totalPoints FROM user_points WHERE userEmail = ?', [req.session.cas_user]);
        const points = pointRows.length > 0 ? pointRows[0].totalPoints : 0;
        if (points === 0) {
            return res.json({ points: 0, rank: '-' });
        }
        const [rankRows] = await conn.query(`
            SELECT COUNT(*) + 1 as \`rank\` 
            FROM user_points 
            WHERE totalPoints > (SELECT COALESCE(totalPoints, 0) FROM user_points WHERE userEmail = ?)
        `, [req.session.cas_user]);

        const rank = rankRows[0].rank;

        res.json({ points, rank });
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get all events (authenticated users can see all events)
app.get('/api/allEvents', requireAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows, fields] = await conn.query('SELECT * FROM events');
        res.json(rows);
    } catch (err) {
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// ============= CLUB ADMIN ONLY ENDPOINTS =============

// Create event (club admins only)
app.post('/api/addEvent', requireClubAuth, async function (req, res) {
    try {
        let { name, displayContent, formExpressions, registrationAllowed } = req.body;

        if (!name || !displayContent || !formExpressions) {
            return res.json({ success: false, error: "Missing required fields" });
        }

        name = xss(name);
        displayContent = displayContent.map(field => ({
            label: xss(field.label || ""),
            type: xss(field.type || ""),
        }));

        const sanitizedExprs = formExpressions.map(field => ({
            label: xss(field.label || ""),
            value: xss(field.value || ""),
        }));

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [rows, fields] = await conn.query(
                'INSERT INTO events (name, displayContent, formExpressions, registrationAllowed, ownerEmail) VALUES (?, ?, ?, ?, ?)',
                [
                    name,
                    JSON.stringify(displayContent),
                    JSON.stringify(sanitizedExprs),
                    registrationAllowed === true ? 1 : 0,
                    req.session.cas_user
                ]
            );

            await conn.commit();
            console.log(`Event created: ${name} by ${req.session.cas_user}`);
            res.json({ success: true });
        } catch (err) {
            await conn.rollback();
            res.json({ success: false, error: "Database error or event already exists!" });
        } finally {
            conn.release();
        }
    } catch (err) {
        console.log(err);
        res.json({ success: false, error: "Invalid input" });
    }
});

// Update event (club admins only)
app.post('/api/updateEvent', requireClubAuth, async function (req, res) {
    try {
        let { name, displayContent, formExpressions, registrationAllowed } = req.body;

        if (!name) {
            return res.json({ success: false, error: "Event name is required" });
        }

        name = xss(name);
        displayContent = displayContent.map(field => ({
            label: xss(field.label || ""),
            type: xss(field.type || ""),
        }));

        const sanitizedExprs = formExpressions.map(field => ({
            label: xss(field.label || ""),
            value: xss(field.value || ""),
        }));

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [rows, fields] = await conn.query(
                'UPDATE events SET displayContent=?, formExpressions=?, registrationAllowed=? WHERE name=? AND ownerEmail=?',
                [
                    JSON.stringify(displayContent),
                    JSON.stringify(sanitizedExprs),
                    registrationAllowed === true ? 1 : 0,
                    name,
                    req.session.cas_user,
                ]
            );

            await conn.commit();
            res.json({ success: true });
        } catch (err) {
            await conn.rollback();
            res.json({ success: false, error: "Database error or event does not exist!" });
        } finally {
            conn.release();
        }
    } catch (err) {
        console.log(err);
        res.json({ success: false, error: "Invalid input" });
    }
});

// Get club events (club admins only)
app.get('/api/getClubEvents', requireClubAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows, fields] = await conn.query('SELECT * FROM events WHERE ownerEmail=?', [req.session.cas_user]);
        res.json(rows);
    } catch (err) {
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get event responses (club admins only - for events they own)
app.get('/api/getEventResponses', requireClubAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows, fields] = await conn.query('SELECT r.* FROM responses r JOIN events e ON r.eventName=e.name WHERE r.eventName=? AND e.ownerEmail=?', [req.query.eventName, req.session.cas_user]);
        res.json(rows);
    } catch (err) {
        console.log(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Create task (club admins only)
app.post('/api/tasks', requireClubAuth, async function (req, res) {
    try {
        const { title, description, points, category } = req.body;

        if (!title || !description || !points || points <= 0) {
            return res.json({ success: false, error: "Missing or invalid required fields" });
        }

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            const [result] = await conn.query(
                'INSERT INTO tasks (title, description, points, createdBy, category) VALUES (?, ?, ?, ?, ?)',
                [xss(title), xss(description), parseInt(points), req.session.cas_user, xss(category || 'general')]
            );

            await conn.commit();
            console.log(`Task created: ${title} by ${req.session.cas_user}`);
            res.json({ success: true, taskId: result.insertId });
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Failed to create task" });
    }
});
// Add this endpoint to your backend code (around line 400, near other submission endpoints)

// Edit task submission (authenticated users only - can only edit their own submissions)
app.put('/api/submissions/:submissionId/edit', requireAuth, async function (req, res) {
    try {
        const submissionId = parseInt(req.params.submissionId);
        const { imageUrl, submissionDetails } = req.body;

        if (!imageUrl || !imageUrl.trim()) {
            return res.json({ success: false, error: "Image URL is required" });
        }

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Get submission and verify ownership
            const [submissionRows] = await conn.query(
                'SELECT ts.*, t.status as taskStatus FROM task_submissions ts JOIN tasks t ON ts.taskId = t.id WHERE ts.id = ?',
                [submissionId]
            );

            if (submissionRows.length === 0) {
                res.json({ success: false, error: "Submission not found" });
                return;
            }

            const submission = submissionRows[0];

            // Verify the user owns this submission
            if (submission.userEmail !== req.session.cas_user) {
                console.log(`Unauthorized edit attempt: ${req.session.cas_user} tried to edit submission ${submissionId}`);
                res.json({ success: false, error: "You can only edit your own submissions" });
                return;
            }

            // Check if submission is approved (can't edit approved submissions)
            if (submission.status === 'approved') {
                res.json({ success: false, error: "Cannot edit approved submissions" });
                return;
            }

            // Check if task is still active
            if (submission.taskStatus !== 'active') {
                res.json({ success: false, error: "Cannot edit submission for inactive task" });
                return;
            }

            // Update submission
            await conn.query(
                `UPDATE task_submissions 
                 SET imageUrl = ?, submissionDetails = ?, status = 'pending', submittedAt = CURRENT_TIMESTAMP, 
                     reviewedAt = NULL, reviewedBy = NULL, reviewComments = NULL
                 WHERE id = ?`,
                [xss(imageUrl), xss(submissionDetails || ''), submissionId]
            );

            await conn.commit();
            console.log(`Submission edited: User ${req.session.cas_user} edited submission ${submissionId}`);
            res.json({ success: true });
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Failed to edit submission" });
    }
});
// Get admin tasks (club admins only - all tasks)
app.get('/api/admin/tasks', requireClubAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const [rows] = await conn.query('SELECT * FROM tasks ORDER BY createdAt DESC');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Get submissions for review (club admins only - for all tasks)
app.get('/api/admin/submissions', requireClubAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        const status = req.query.status || 'pending';
        const [rows] = await conn.query(`
            SELECT ts.*, t.title, t.description, t.points, t.category, t.createdBy
            FROM task_submissions ts
            JOIN tasks t ON ts.taskId = t.id
            WHERE ts.status = ?
            ORDER BY ts.submittedAt ASC
        `, [status]);

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Database error" });
    } finally {
        conn.release();
    }
});

// Approve/reject task submission (club admins only - for any task)
app.post('/api/admin/submissions/:submissionId/:action', requireClubAuth, async function (req, res) {
    try {
        const submissionId = parseInt(req.params.submissionId);
        const action = req.params.action;
        const { comments } = req.body;

        if (!['approve', 'reject'].includes(action)) {
            return res.json({ success: false, error: "Invalid action" });
        }

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Get submission details (removed createdBy restriction)
            const [submissionRows] = await conn.query(`
                SELECT ts.*, t.points, t.title
                FROM task_submissions ts 
                JOIN tasks t ON ts.taskId = t.id 
                WHERE ts.id = ?
            `, [submissionId]);

            if (submissionRows.length === 0) {
                await conn.rollback();
                return res.json({ success: false, error: "Submission not found" });
            }

            const submission = submissionRows[0];

            if (submission.status !== 'pending') {
                await conn.rollback();
                return res.json({ success: false, error: "Submission already reviewed" });
            }

            // Update submission status
            await conn.query(`
                UPDATE task_submissions 
                SET status = ?, reviewedBy = ?, reviewedAt = NOW(), reviewComments = ?
                WHERE id = ?
            `, [action === 'approve' ? 'approved' : 'rejected', req.session.cas_user, comments, submissionId]);

            // If approved, update user points
            if (action === 'approve') {
                await conn.query(`
                    INSERT INTO user_points (userEmail, totalPoints, lastUpdated) 
                    VALUES (?, ?, NOW()) 
                    ON DUPLICATE KEY UPDATE 
                    totalPoints = totalPoints + ?, lastUpdated = NOW()
                `, [submission.userEmail, submission.points, submission.points]);
            }

            await conn.commit();
            console.log(`Submission ${action}d: ${submission.title} by ${submission.userEmail} (reviewed by ${req.session.cas_user})`);
            res.json({ success: true });
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Failed to process submission" });
    }
});

// Update task (club admins only - any task)
app.put('/api/admin/tasks/:taskId', requireClubAuth, async function (req, res) {
    try {
        const taskId = parseInt(req.params.taskId);
        const { status, title, description, points, category } = req.body;

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            await conn.query(`
                UPDATE tasks 
                SET status = ?, title = ?, description = ?, points = ?, category = ?
                WHERE id = ?
            `, [status, xss(title), xss(description), parseInt(points), xss(category), taskId]);

            await conn.commit();
            res.json({ success: true });
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Failed to update task" });
    }
});

// Update task status (club admins only - any task)
app.put('/api/tasks', requireClubAuth, async function (req, res) {
    try {
        const { id, status } = req.body;

        if (!id || !status) {
            return res.json({ success: false, error: "Task ID and status are required" });
        }

        const taskId = parseInt(id);
        if (isNaN(taskId)) {
            return res.json({ success: false, error: "Invalid task ID" });
        }

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // Check if task exists (removed createdBy restriction)
            const [taskRows] = await conn.query('SELECT * FROM tasks WHERE id = ?', [taskId]);
            if (taskRows.length === 0) {
                await conn.rollback();
                return res.json({ success: false, error: "Task not found" });
            }

            const task = taskRows[0];

            // Update task status
            const [result] = await conn.query(
                'UPDATE tasks SET status = ? WHERE id = ?',
                [status, taskId]
            );

            if (result.affectedRows === 0) {
                await conn.rollback();
                return res.json({ success: false, error: "Failed to update task status" });
            }

            await conn.commit();
            console.log(`Task status updated: ${task.title} (ID: ${taskId}) set to ${status} by ${req.session.cas_user}`);
            res.json({ success: true });
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Failed to update task status" });
    }
});

// Delete task (club admins only - any task)
app.delete('/api/tasks', requireClubAuth, async function (req, res) {
    try {
        const { id } = req.body;

        if (!id) {
            return res.json({ success: false, error: "Missing required field: id" });
        }

        const taskId = parseInt(id);
        if (isNaN(taskId)) {
            return res.json({ success: false, error: "Invalid task ID" });
        }

        const conn = await pool.getConnection();
        try {
            await conn.beginTransaction();

            // First verify the task exists (removed createdBy restriction)
            const [taskRows] = await conn.query(
                'SELECT id, createdBy, title FROM tasks WHERE id = ?',
                [taskId]
            );

            if (taskRows.length === 0) {
                res.json({ success: false, error: "Task not found" });
                return;
            }

            // Check if there are any submissions for this task
            const [submissionRows] = await conn.query(
                'SELECT COUNT(*) as count FROM task_submissions WHERE taskId = ?',
                [taskId]
            );

            const submissionCount = submissionRows[0].count;

            // Delete the task (removed createdBy restriction)
            await conn.query(
                'DELETE FROM tasks WHERE id = ?',
                [taskId]
            );

            await conn.commit();
            console.log(`Task ${taskId} ("${taskRows[0].title}") deleted by ${req.session.cas_user}. ${submissionCount} submissions were also removed.`);
            res.json({
                success: true,
                message: `Task deleted successfully. ${submissionCount} associated submissions were also removed.`
            });
        } catch (err) {
            await conn.rollback();
            throw err;
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        res.json({ success: false, error: "Failed to delete task" });
    }
});

// ============= DEBUG ENDPOINTS (Remove in production) =============

// Debug endpoint for checking user authentication and admin data
app.get('/api/debug/admin-info', requireClubAuth, async function (req, res) {
    const conn = await pool.getConnection();
    try {
        // Get all tasks
        const [allTasks] = await conn.query('SELECT id, title, createdBy FROM tasks');

        // Get tasks created by current user
        const [myTasks] = await conn.query('SELECT id, title, createdBy FROM tasks WHERE createdBy = ?', [req.session.cas_user]);

        // Get all submissions
        const [allSubmissions] = await conn.query('SELECT id, taskId, userEmail, status FROM task_submissions');

        // Get submissions for my tasks
        const [mySubmissions] = await conn.query(`
            SELECT ts.id, ts.taskId, ts.userEmail, ts.status, t.createdBy
            FROM task_submissions ts
            JOIN tasks t ON ts.taskId = t.id
            WHERE t.createdBy = ?
        `, [req.session.cas_user]);

        res.json({
            currentUser: req.session.cas_user,
            isClub: isClub(req),
            allTasksCount: allTasks.length,
            myTasksCount: myTasks.length,
            allSubmissionsCount: allSubmissions.length,
            mySubmissionsCount: mySubmissions.length,
            allTasks: allTasks,
            myTasks: myTasks,
            allSubmissions: allSubmissions,
            mySubmissions: mySubmissions
        });
    } catch (err) {
        res.json({ error: err.message });
    } finally {
        conn.release();
    }
});

// ============= FALLBACK FOR UNAUTHORIZED ROUTES =============

// Catch-all for any unmatched API routes
app.all('/api/*', (req, res) => {
    console.log('Unmatched API route accessed:', req.method, req.path, req.url);
    res.status(404).json({
        error: 'API endpoint not found',
        method: req.method,
        path: req.path,
        url: req.url
    });
});

app.listen(8082, () => {
    console.log("🔐 Secured Enhanced Buzz App started on port 8082!");
    console.log("✅ Security features: XSS Protection, SQL Injection Prevention, Rate Limiting, Role-based Access");
    console.log("🎯 User flow: Login → Tasks → Leaderboard");
    console.log("⚙️ Admin flow: Login → Admin Dashboard");
    console.log("📊 Debug endpoint available: /api/debug/admin-info (admin only)");
});
