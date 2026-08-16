# Cricket Live - Live Cricket Score Website

A modern, responsive live cricket score website built with HTML5, CSS3, and vanilla JavaScript. Uses the [SportScore API](https://sportscore.com/developers/) for real-time cricket data.

## Features

- **Live Match Scores** - Real-time cricket scores with live indicators
- **Match Details** - Detailed modal with score breakdown
- **Tabs** - Live, Upcoming, and Results tabs
- **Search** - Search matches by team name or tournament
- **Auto Refresh** - Automatic score updates every 30 seconds
- **Team Logos** - Displays team images from API when available
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Accessibility** - Semantic HTML, keyboard navigation, ARIA labels

## Project Structure

```
cricket-live/
├── index.html      # Main HTML file
├── style.css       # Styles with CSS variables
├── script.js       # JavaScript with SportScore API integration
└── README.md       # This file
```

## Quick Start

1. Clone or download the repository
2. Open `index.html` in a web browser
3. Live scores will load automatically from SportScore API

## API Configuration

This project uses **SportScore** (`https://sportscore.com`) - a free, CORS-open sports API that requires no API key.

### Endpoint Used

```
https://sportscore.com/api/widget/matches/?sport=cricket&limit=50
```

### Why SportScore?

- **Free** - No API key required for open-source projects
- **CORS-open** - Works directly from browser (no backend needed)
- **Real-time** - Live scores with 60-second edge caching
- **No signup** - Just make requests

### Switching to Demo Mode

Set `DEMO_MODE = true` in `script.js` to use built-in sample data instead of the API.

## GitHub Pages Deployment

### Step 1: Create a GitHub Repository

1. Go to [GitHub](https://github.com)
2. Click the **+** icon and select **New repository**
3. Name your repository (e.g., `cricket-live`)
4. Select **Public** visibility
5. Click **Create repository**

### Step 2: Upload Files

1. In your new repository, click **uploading an existing file**
2. Drag and drop all four files:
   - `index.html`
   - `style.css`
   - `script.js`
   - `README.md`
3. Click **Commit changes**

### Step 3: Enable GitHub Pages

1. Go to **Settings** in your repository
2. Scroll down to **Pages** in the left sidebar
3. Under **Source**, select **Deploy from a branch**
4. Under **Branch**, select `main` (or `master`) and folder `/ (root)`
5. Click **Save**

### Step 4: Access Your Site

1. Wait 1-2 minutes for deployment
2. Your site will be available at:
   ```
   https://yourusername.github.io/cricket-live/
   ```

## Customization

### Colors

Edit the CSS variables in `style.css`:

```css
:root {
    --primary-dark: #0a1628;
    --primary-navy: #1a2a4a;
    --accent-green: #2ecc71;
    --live-red: #e74c3c;
    /* ... */
}
```

### Refresh Interval

Change the auto-refresh interval in `script.js`:

```javascript
const REFRESH_INTERVAL = 30000; // 30 seconds
```

### Demo Data

Add or modify demo matches in the `DEMO_MATCHES` array in `script.js`.

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers (iOS Safari, Chrome for Android)

## License

MIT License - feel free to use for personal or commercial projects.
