# Development Guide

## Project Structure

```
link-card-preview/
├── main.js              # Main plugin code
├── styles.css           # Plugin styles
├── manifest.json        # Plugin manifest (required by Obsidian)
├── versions.json        # Version compatibility map
├── package.json         # npm package configuration
├── version-bump.mjs     # Version bumping script
├── LICENSE              # MIT License
├── README.md            # User documentation
├── DEVELOPMENT.md       # This file
└── .gitignore          # Git ignore rules
```

## Development Setup

1. Clone this repository to your local machine
2. Copy the plugin files to your Obsidian vault's plugin directory:
   ```bash
   cp -r . /path/to/vault/.obsidian/plugins/link-card-preview/
   ```
3. Reload Obsidian or restart the app
4. Enable the plugin in Settings → Community Plugins

## Making Changes

### Code Changes

The plugin is written in vanilla JavaScript and doesn't require a build step:

1. Edit `main.js` for plugin logic changes
2. Edit `styles.css` for styling changes
3. Reload Obsidian to test your changes (Ctrl/Cmd + R in developer mode)

### Testing

1. Enable Developer Mode in Obsidian:
   - Settings → Appearance → Advanced → Enable Developer Tools
2. Open Developer Console: Ctrl+Shift+I (Windows/Linux) or Cmd+Option+I (Mac)
3. Check console for errors
4. Test all features:
   - Basic link cards
   - Cards with properties
   - Cards with headers
   - Cards with custom thumbnails
   - Error handling

### CSS Variables

The plugin uses Obsidian's CSS variables for theming:

- `--background-modifier-border`
- `--background-primary`
- `--background-secondary`
- `--background-primary-alt`
- `--background-modifier-error`
- `--background-modifier-error-hover`
- `--text-normal`
- `--text-muted`
- `--text-accent`
- `--text-error`
- `--font-monospace`

## Releasing a New Version

1. Update version in `package.json`
2. Run version bump script:
   ```bash
   npm run version
   ```
3. Update README.md with new features/changes
4. Commit changes:
   ```bash
   git add .
   git commit -m "Release version X.Y.Z"
   git tag X.Y.Z
   git push origin master --tags
   ```

## Plugin Architecture

### Main Components

1. **Plugin Class** (`LinkCardPreviewPlugin`)
   - Registers markdown code block processor
   - Manages settings
   - Handles plugin lifecycle

2. **Code Block Processor** (`processLinkCard`)
   - Parses link-card code blocks
   - Extracts data from linked notes
   - Renders cards or errors

3. **Data Extractors**
   - `extractProperties`: Extracts frontmatter properties
   - `extractThumbnail`: Finds or resolves thumbnail images
   - `extractTextBlock`: Extracts content under headers

4. **Renderers**
   - `renderCard`: Renders link cards
   - `renderErrorCard`: Renders error messages

5. **Settings Tab** (`LinkCardPreviewSettingTab`)
   - Manages plugin configuration
   - Provides UI for user preferences

## Code Style

- Use tabs for indentation
- Use async/await for asynchronous operations
- Add comments for complex logic
- Follow existing code patterns
- Keep functions focused and small

## API Usage

The plugin uses these Obsidian APIs:

- `Plugin` - Base plugin class
- `PluginSettingTab` - Settings interface
- `MarkdownRenderer` - Renders markdown content
- `app.metadataCache` - Accesses file metadata
- `app.vault` - Reads file content

## Common Development Tasks

### Add a new parameter

1. Update `parseConfig()` to parse the new parameter
2. Update `processLinkCard()` to use the parameter
3. Update README.md with parameter documentation
4. Test thoroughly

### Modify card layout

1. Edit `renderCard()` for HTML structure
2. Edit `styles.css` for styling
3. Test in both light and dark themes
4. Test responsive behavior

### Fix a bug

1. Reproduce the bug
2. Check console for errors
3. Add error handling if needed
4. Test the fix
5. Document the fix in commit message

## Troubleshooting

**Plugin not loading**
- Check manifest.json syntax
- Verify all required files exist
- Check Obsidian console for errors

**Changes not appearing**
- Reload Obsidian (Ctrl/Cmd + R)
- Check if plugin is enabled
- Clear cache if needed

**Styling issues**
- Verify CSS variable names
- Test in both light/dark themes
- Check browser developer tools

## Resources

- [Obsidian Plugin Developer Docs](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin)
- [Obsidian API Reference](https://docs.obsidian.md/Reference/TypeScript+API/Plugin)
- [Community Plugins Guidelines](https://docs.obsidian.md/Plugins/Releasing/Submit+your+plugin)
