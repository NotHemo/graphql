# GraphQL Profile Project

A modern, interactive single-page app that displays user data from a GraphQL API with beautiful SVG visualizations.

## 📁 Project Structure

```
graphql/
├── index.html              # SPA shell (single entry point, all routes)
├── 404.html                # Static-host fallback → redirects into the SPA's 404 view
├── styles/
│   ├── main.css           # Base styles, login page
│   ├── profile.css        # Profile page specific styles
│   └── errors.css         # 404 / generic error page styles
└── js/
    ├── app.js              # Route table / entry point
    ├── router.js           # Minimal hash router (#/login, #/profile, #/error, 404)
    ├── config.js           # API configuration
    ├── auth/
    │   └── auth.js         # Authentication utilities
    ├── api/
    │   └── graphql.js      # GraphQL API client
    ├── graphs/
    │   └── svgGraphs.js    # SVG graph generators
    └── pages/
        ├── loginPage.js     # Login view
        ├── profilePage.js   # Profile view
        ├── errorPage.js     # Generic error view
        └── notFoundPage.js  # 404 view
```

## 🧭 Routing

The app is a single HTML page (`index.html`); `js/router.js` swaps views in and
out of `#app` based on the URL hash:

| Route              | View                                             |
|---------------------|--------------------------------------------------|
| `#/login`           | Sign-in form (redirects to `#/profile` if already authenticated) |
| `#/profile`          | Dashboard (redirects to `#/login` if not authenticated) |
| `#/error?message=…` | Generic error page, used when data fails to load |
| anything else        | 404 page |

`404.html` exists purely for static hosts (GitHub Pages, etc.) that serve it
for unmatched real URLs — it redirects into the SPA so the themed 404 view
still shows up.

## 🚀 Getting Started

### 1. Configuration

Open `js/config.js` and update the domain:

```javascript
export const API_CONFIG = {
    domain: 'your-school-domain.com',
    ...
};
```

### 2. Running the Project

Since this is a static website, you can:

**Option A: Use a local server (recommended)**
```powershell
# Using Python
python -m http.server 8000

# Using Node.js (if you have http-server installed)
npx http-server

# Using PHP
php -S localhost:8000
```

**Option B: Use VS Code Live Server extension**
- Install "Live Server" extension in VS Code
- Right-click on `index.html` → "Open with Live Server"

### 3. Login

- Navigate to the login page (index.html)
- Enter your credentials:
  - Username or Email
  - Password
- Click "Sign In"

### 4. View Your Profile

After successful login, you'll be redirected to your profile page showing:
- Basic user information
- Total XP, Audit Ratio, Projects Count, Average Grade
- 4 interactive SVG graphs
- Recent projects list

## 📊 Features Implemented

### Authentication System
✅ Login with username:password OR email:password  
✅ JWT token handling  
✅ Base64 encoding for Basic authentication  
✅ Error handling for invalid credentials  
✅ Logout functionality  
✅ Protected routes (auto-redirect if not authenticated)  

### GraphQL Queries
✅ **Normal Queries**: Simple data fetching (user info)  
✅ **Nested Queries**: Related data (transactions with objects)  
✅ **Queries with Arguments**: Filtered data (specific limits, conditions)  

### Profile Display
✅ User identification (name, login, email, ID)  
✅ Total XP earned  
✅ Audit ratio  
✅ Projects completed  
✅ Average grade  

### SVG Graphs (4 Different Types)
1. **XP Over Time** - Line graph showing cumulative XP progression
2. **Audit Ratio** - Donut chart showing done vs received audits
3. **XP by Project** - Bar chart showing top 10 projects by XP
4. **Pass/Fail Ratio** - Pie chart showing success rate

## 🎨 Design Features

- Modern, clean UI with a professional color palette
- Responsive design (mobile-friendly)
- Smooth animations and transitions
- Interactive hover effects
- Loading states
- Error handling with user-friendly messages

## 📦 Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables, Flexbox, Grid
- **JavaScript ES6+**: Modules, async/await, Fetch API
- **SVG**: Dynamic graph generation
- **GraphQL**: Data querying
- **JWT**: Authentication

## 🔧 Code Architecture

### Modular Structure
- **Separation of Concerns**: Each module has a single responsibility
- **ES6 Modules**: Clean imports/exports
- **Async/Await**: Modern asynchronous handling
- **Error Handling**: Try-catch blocks throughout

### Key Modules

**config.js**: Centralized configuration  
**auth/auth.js**: All authentication logic  
**api/graphql.js**: GraphQL query functions  
**graphs/svgGraphs.js**: SVG generation utilities  
**profile/main.js**: Profile page orchestration  

## 🌐 Deployment

You can host this project on:

### GitHub Pages
1. Create a GitHub repository
2. Push your code
3. Go to Settings → Pages
4. Select main branch → Save
5. Your site will be at `https://yourusername.github.io/repo-name`

### Netlify
1. Create account at [netlify.com](https://www.netlify.com)
2. Drag and drop the `graphql` folder
3. Site deployed instantly

### Vercel
1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Follow prompts

## 📝 GraphQL Query Examples

The project demonstrates all three types of GraphQL queries:

### Normal Query
```graphql
query {
    user {
        id
        login
        email
    }
}
```

### Nested Query
```graphql
query {
    transaction {
        id
        amount
        object {
            name
            type
        }
    }
}
```

### Query with Arguments
```graphql
query($limit: Int!) {
    transaction(
        where: { type: { _eq: "xp" } }
        limit: $limit
    ) {
        id
        amount
    }
}
```

## 🐛 Troubleshooting

**Login fails**: 
- Check your credentials
- Verify the domain in config.js
- Check browser console for errors

**Data not loading**:
- Ensure you're logged in
- Check network tab for API errors
- Verify JWT token is valid

**Graphs not showing**:
- Check if data is being fetched
- Open browser console for errors
- Ensure SVG IDs match in HTML and JS

## 📚 Resources

- [GraphQL Documentation](https://graphql.org/learn/)
- [SVG Tutorial](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial)
- [JWT Introduction](https://jwt.io/introduction)
- [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

## 🎯 Project Requirements Checklist

- [x] Login page with username/email support
- [x] JWT authentication
- [x] Error handling
- [x] Logout functionality
- [x] Display 3+ pieces of user information
- [x] Normal GraphQL queries
- [x] Nested GraphQL queries
- [x] Queries with arguments
- [x] 2+ SVG graphs (we have 4!)
- [x] Clean UI/UX
- [x] Ready for hosting

## 👤 Author

Mohammed Sami - GraphQL Profile Project
