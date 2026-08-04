export const API_CONFIG = {
    rebootdomain: 'learn.reboot01.com/',
    get signinEndpoint() {
        return `https://${this.rebootdomain}/api/auth/signin`;
    },
    get graphqlEndpoint() {
        return `https://${this.rebootdomain}/api/graphql-engine/v1/graphql`;
    }
};

export const STORAGE_KEYS = {
    JWT_TOKEN: 'graphql_jwt_token',
    USER_ID: 'graphql_user_id',
    USER_LOGIN: 'graphql_user_login'
};

export const QUERY_LIMITS = {
    RECENT_PROJECTS: 10,
    XP_TRANSACTIONS: 100
};
