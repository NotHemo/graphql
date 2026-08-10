// ============================================
// Profile Page
// ============================================

import { logout } from '../auth/auth.js';
import { navigate } from '../router.js';
import {
    getUserInfo,
    getAllUserTransactions,
    getUserProgress,
    getUserStats,
    getProjectResults
} from '../api/graphql.js';
import {
    generateXPOverTimeGraph,
    generateAuditRatioGraph,
    generateXPByProjectGraph,
    generatePassFailGraph
} from '../graphs/svgGraphs.js';

export function renderProfile() {
    document.title = 'My Profile - GraphQL';

    const app = document.getElementById('app');
    app.innerHTML = `
        <nav class="navbar">
            <div class="nav-content">
                <h1>My Profile</h1>
                <button id="logoutBtn" class="btn-secondary">Logout</button>
            </div>
        </nav>

        <main class="profile-container">
            <!-- User Info Section -->
            <section class="user-info-section">
                <div class="user-header">
                    <div id="userBasicInfo" class="user-basic-info">
                    </div>
                </div>
            </section>

            <!-- Stats Cards Section -->
            <section class="stats-section">
                <div class="stats-grid">
                    <div class="stat-card" id="xpCard">
                        <h3>Total XP</h3>
                        <div class="stat-value" id="totalXP">--</div>
                    </div>

                    <div class="stat-card" id="auditCard">
                        <h3>Audit Ratio</h3>
                        <div class="stat-value" id="auditRatio">--</div>
                    </div>

                    <div class="stat-card" id="projectsCard">
                        <h3>Projects Completed</h3>
                        <div class="stat-value" id="projectsCompleted">--</div>
                    </div>

                    <div class="stat-card" id="gradeCard">
                        <h3>Average Grade</h3>
                        <div class="stat-value" id="averageGrade">--</div>
                    </div>
                </div>
            </section>

            <!-- Graphs Section -->
            <section class="graphs-section">
                <h2>Statistics & Progress</h2>

                <div class="graph-container">
                    <div class="graph-card">
                        <h3>XP Progression Over Time</h3>
                        <svg id="xpOverTimeGraph" class="graph-svg"></svg>
                    </div>

                    <div class="graph-card">
                        <h3>Audit Ratio</h3>
                        <svg id="auditRatioGraph" class="graph-svg"></svg>
                    </div>

                    <div class="graph-card">
                        <h3>XP by Project</h3>
                        <svg id="xpByProjectGraph" class="graph-svg"></svg>
                    </div>

                    <div class="graph-card">
                        <h3>Pass/Fail Ratio</h3>
                        <svg id="passFailGraph" class="graph-svg"></svg>
                    </div>
                </div>
            </section>

            <!-- Projects List Section -->
            <section class="projects-section">
                <h2>Recent Projects</h2>
                <div id="projectsList" class="projects-list">
                </div>
            </section>
        </main>
    `;

    document.getElementById('logoutBtn').addEventListener('click', logout);

    loadProfileData();
}

async function loadProfileData() {
    try {

        const [userInfo, stats, allTransactions, progress, results] = await Promise.all([
            getUserInfo(),
            getUserStats(),
            getAllUserTransactions(),
            getUserProgress(),
            getProjectResults()

        ]);

        const xpTransactions = filterTopLevelXP(allTransactions);
        const totalXP = xpTransactions.reduce((sum, t) => sum + t.amount, 0);

        const dedupedResults = dedupeResultsByProject(results.result);
        const projectsCompleted = dedupedResults.filter(r => r.grade >= 1).length;

        // data to display..
        displayUserInfo(userInfo.user[0]);
        displayStats(stats, totalXP, projectsCompleted);
        displayGraphs(xpTransactions, stats.user[0], dedupedResults);
        displayRecentProjects(xpTransactions);

    } catch (error) {
        if (error.message === 'SESSION_EXPIRED') return;

        console.error('Error loading profile data:', error);
        navigate('/error?message=' + encodeURIComponent('Failed to load profile data. Please try refreshing the page.'));
    }
}

function displayUserInfo(user) {
    const userInfoDiv = document.getElementById('userBasicInfo');

    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ') || user.login;

    userInfoDiv.innerHTML = `
        <h2>${fullName}</h2>
        <p><strong>Login:</strong> ${user.login}</p>
        <p><strong>Email:</strong> ${user.email || 'N/A'}</p>
        <p><strong>ID:</strong> ${user.id}</p>
    `;
}

function displayStats(stats, totalXP, projectsCompleted) {
    document.getElementById('totalXP').textContent = formatXP(totalXP);

    // Audit Ratio
    const auditRatio = stats.user[0].auditRatio?.toFixed(1) || '0.0';
    document.getElementById('auditRatio').textContent = auditRatio;

    document.getElementById('projectsCompleted').textContent = projectsCompleted;

    // Average Grade
    const avgGrade = stats.progress_aggregate.aggregate.avg.grade;
    const gradePercent = avgGrade ? (avgGrade * 100).toFixed(1) + '%' : 'N/A';
    document.getElementById('averageGrade').textContent = gradePercent;
}

// all the graphs to display
function displayGraphs(transactions, userData, results) {
    // XP Over Time
    generateXPOverTimeGraph(transactions, 'xpOverTimeGraph');

    // Audit Ratio
    generateAuditRatioGraph(userData, 'auditRatioGraph');

    // XP by Project
    generateXPByProjectGraph(transactions, 'xpByProjectGraph');

    // Pass/Fail Ratio
    generatePassFailGraph(results, 'passFailGraph');
}

// recent projects display
function displayRecentProjects(transactions) {
    const projectsList = document.getElementById('projectsList');

    // Group by project
    const projects = {};
    transactions.forEach(t => {
        const projectName = t.object?.name || t.path?.split('/').pop() || 'Unknown';
        if (!projects[projectName]) {
            projects[projectName] = {
                name: projectName,
                xp: 0,
                path: t.path,
                date: t.createdAt
            };
        }
        projects[projectName].xp += t.amount;
    });

    // Convert to array and sort by date
    const projectsArray = Object.values(projects)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);

    // Display
    projectsList.innerHTML = projectsArray.map(project => `
        <div class="project-item">
            <div class="project-info">
                <h4>${project.name}</h4>
                <p>${project.path || 'No path'}</p>
                <p style="font-size: 0.75rem; color: #9ca3af;">${formatDate(project.date)}</p>
            </div>
            <div class="project-stats">
                <div class="project-xp">${formatXP(project.xp)} XP</div>
            </div>
        </div>
    `).join('');
}

// ============================================
// Helper Functions
// ============================================

function pathDepth(path) {
    return (path || '').split('/').filter(Boolean).length;
}

function filterTopLevelXP(transactions) {
    return transactions.filter(t => pathDepth(t.path) === 3);
}

function dedupeResultsByProject(results) {
    const seen = new Set();
    const deduped = [];
    for (const r of results) {
        const key = r.object?.id ?? r.path;
        if (seen.has(key)) continue;
        seen.add(key);
        deduped.push(r);
    }
    return deduped;
}

function formatXP(xp) {
    if (xp >= 1000000) return (xp / 1000000).toFixed(2) + ' MB';
    if (xp >= 1000) return (xp / 1000).toFixed(1) + ' kB';
    return xp.toLocaleString() + ' B';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}
