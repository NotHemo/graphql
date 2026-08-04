// ============================================
// Profile Page Main Script
// ============================================

import { requireAuth, logout } from '../auth/auth.js';
import {
    getUserInfo,
    getUserTransactions,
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

// Require authentication
requireAuth();

// Initialize page
document.addEventListener('DOMContentLoaded', async () => {
    // Set up logout button
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Load all data
    await loadProfileData();
});

/**
 * Load all profile data
 */
async function loadProfileData() {
    try {
        // Fetch all data in parallel
        const [userInfo, stats, transactions, progress, results] = await Promise.all([
            getUserInfo(),
            getUserStats(),
            getUserTransactions(100),
            getUserProgress(),
            getProjectResults()
        ]);
        
        // Display data
        displayUserInfo(userInfo.user[0]);
        displayStats(stats);
        displayGraphs(transactions.transaction, stats.user[0], results.result);
        displayRecentProjects(transactions.transaction);
        
    } catch (error) {
        if (error.message === 'SESSION_EXPIRED') return;

        console.error('Error loading profile data:', error);
        alert('Failed to load profile data. Please try refreshing the page.');
    }
}

/**
 * Display user basic information
 */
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

/**
 * Display statistics cards
 */
function displayStats(stats) {
    // Total XP
    const totalXP = stats.transaction_aggregate.aggregate.sum.amount || 0;
    document.getElementById('totalXP').textContent = formatXP(totalXP);
    
    // Audit Ratio
    const auditRatio = stats.user[0].auditRatio?.toFixed(2) || '0.00';
    document.getElementById('auditRatio').textContent = auditRatio;
    
    // Projects Completed
    const projectsCount = stats.result_aggregate.aggregate.count || 0;
    document.getElementById('projectsCompleted').textContent = projectsCount;
    
    // Average Grade
    const avgGrade = stats.progress_aggregate.aggregate.avg.grade;
    const gradePercent = avgGrade ? (avgGrade * 100).toFixed(1) + '%' : 'N/A';
    document.getElementById('averageGrade').textContent = gradePercent;
}

/**
 * Display all graphs
 */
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

/**
 * Display recent projects list
 */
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

/**
 * Format XP value
 */
function formatXP(xp) {
    if (xp >= 1000000) return (xp / 1000000).toFixed(2) + 'M';
    if (xp >= 1000) return (xp / 1000).toFixed(1) + 'k';
    return xp.toLocaleString();
}

/**
 * Format date
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}
