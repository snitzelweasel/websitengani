# How to Add Persistent Songs to Your Playlist

When you host your website, songs added through the interface will only be saved locally in each visitor's browser. To have songs that appear for everyone who visits your website, you need to add them as "default songs" in the code.

## Steps to Add Default Songs:

1. **Get Spotify Embed Code:**
   - Go to Spotify (web or app)
   - Find the song you want to add
   - Click "Share" → "Embed track"
   - Copy the iframe code

2. **Add to script.js:**
   - Open `script.js` in a text editor
   - Find the `defaultSongs` array (around line 165)
   - Add your song in this format:

```javascript
const defaultSongs = [
    {
        iframe: '<iframe style="border-radius:12px" src="https://open.spotify.com/embed/track/YOUR_TRACK_ID" width="100%" height="152" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
        id: 1
    },
    {
        iframe: '<iframe style="border-radius:12px" src="https://open.spotify.com/embed/track/ANOTHER_TRACK_ID" width="100%" height="152" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
        id: 2
    }
    // Add more songs here...
];
```

3. **Save and Upload:**
   - Save the `script.js` file
   - Upload/deploy your website
   - The songs will now appear for all visitors

## Notes:
- Default songs cannot be removed by visitors
- Visitors can still add their own songs (saved locally)
- Each song needs a unique `id` number
- Make sure to keep the comma after each song object (except the last one)

## Example with Real Song:
```javascript
const defaultSongs = [
    {
        iframe: '<iframe style="border-radius:12px" src="https://open.spotify.com/embed/track/4iV5W9uYEdYUVa79Axb7Rh?utm_source=generator" width="100%" height="152" frameBorder="0" allowfullscreen="" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>',
        id: 1
    }
];
```