// ============================================
// GraphQL API Client
// ============================================

import { API_CONFIG } from '../config.js';
import { getToken, isAuthenticated, handleSessionExpired } from '../auth/auth.js';

/**
 * Execute a GraphQL query
 */
export async function graphqlQuery(query, variables = {}) {
    if (!isAuthenticated()) {
        handleSessionExpired();
        throw new Error('SESSION_EXPIRED');
    }

    const token = getToken();

    try {
        console.log('GraphQL Query:', {
            endpoint: API_CONFIG.graphqlEndpoint,
            hasToken: !!token,
            tokenPreview: token.substring(0, 30) + '...',
            variables: Object.keys(variables)
        });
        
        const response = await fetch(API_CONFIG.graphqlEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                query,
                variables
            })
        });
        
        if (response.status === 401) {
            handleSessionExpired();
            throw new Error('SESSION_EXPIRED');
        }

        if (!response.ok) {
            const errorText = await response.text();
            console.error('GraphQL HTTP Error:', {
                status: response.status,
                statusText: response.statusText,
                body: errorText.substring(0, 200)
            });
            throw new Error(`GraphQL request failed: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.errors) {
            console.error('GraphQL Errors:', data.errors);
            console.warn('Query that failed:', query.substring(0, 100));
            throw new Error(data.errors[0]?.message || 'GraphQL query error');
        }
        
        return data.data;
        
    } catch (error) {
        console.error('GraphQL query error:', error);
        throw error;
    }
}

// get user info, normal query
export async function getUserInfo() {
    const query = `
        query {
            user {
                id
                login
                email
                firstName
                lastName
            }
        }
    `;
    
    return graphqlQuery(query);
}

// getting user xp, nested query
export async function getUserTransactions(limit = 100, offset = 0) {
    const query = `
        query($limit: Int!, $offset: Int!) {
            transaction(
                where: {
                    type: { _eq: "xp" }
                    user: { id: { _is_null: false } }
                }
                order_by: { createdAt: desc }
                limit: $limit
                offset: $offset
            ) {
                id
                type
                amount
                createdAt
                path
                object {
                    id
                    name
                    type
                }
            }
        }
    `;

    return graphqlQuery(query, { limit, offset });
}

/**
 * Get every XP transaction the user has, paginating past the single-request
 * row limit. A fixed `limit` on getUserTransactions silently drops whatever
 * falls outside the window (oldest transactions, since results are ordered
 * newest-first) once the account has more xp transactions than that limit —
 * which piscine sub-exercises alone can easily exceed.
 */
export async function getAllUserTransactions(pageSize = 1000) {
    let offset = 0;
    let all = [];

    while (true) {
        const page = await getUserTransactions(pageSize, offset);
        const rows = page.transaction;
        all = all.concat(rows);

        if (rows.length < pageSize) break;
        offset += pageSize;
    }

    return all;
}

// user progress, nested query
export async function getUserProgress() {
    const query = `
        query {
            progress {
                id
                grade
                createdAt
                updatedAt
                path
                object {
                    id
                    name
                    type
                }
            }
        }
    `;
    
    return graphqlQuery(query);
}

// audits info
export async function getUserAudits() {
    const query = `
        query {
            user {
                id
                auditRatio
                totalUp
                totalDown
            }
        }
    `;
    
    return graphqlQuery(query);
}

// project results
export async function getProjectResults() {
    const query = `
        query {
            result(
                where: {
                    object: { type: { _eq: "project" } }
                }
                order_by: { createdAt: desc }
            ) {
                id
                grade
                type
                createdAt
                path
                object {
                    id
                    name
                    type
                }
            }
        }
    `;
    
    return graphqlQuery(query);
}

// get object by id
export async function getObjectById(objectId) {
    const query = `
        query($id: Int!) {
            object(where: { id: { _eq: $id } }) {
                id
                name
                type
                attrs
            }
        }
    `;
    
    return graphqlQuery(query, { id: objectId });
}

export async function getUserStats() {
    const query = `
        query {
            user {
                id
                login
                auditRatio
                totalUp
                totalDown
            }
            progress_aggregate {
                aggregate {
                    avg {
                        grade
                    }
                }
            }
        }
    `;

    return graphqlQuery(query);
}
