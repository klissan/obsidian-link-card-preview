# Link Card Preview Plugin

Transform internal Obsidian links into beautiful, customizable cards with properties, thumbnails, and content sections.

## Features

- **Card Representation**: Display internal links as visually appealing cards
- **Property Display**: Show selected frontmatter properties from the linked note
- **Thumbnail Support**: Automatically extract and display the first image from the linked note
- **Content Sections**: Include content from specific headers in your cards
- **Customizable Layout**: Choose between horizontal and vertical card layouts
- **Responsive Design**: Cards adapt to different screen sizes

## Installation

1. Copy the `link-card-preview` folder to your vault's `.obsidian/plugins/` directory
2. Reload Obsidian or restart the app
3. Go to Settings → Community Plugins
4. Enable "Link Card Preview"

## Usage

### Basic Syntax

Create a link card using a code block with the `link-card` language identifier:

````markdown
```link-card
link: [[Your Note Name]]
properties: property1, property2, property3
header: Header Name
```
````

### Parameters

- **link**: The internal link to the note you want to display (required)
  - Format: `[[Note Name]]` or just `Note Name`

- **properties**: Comma-separated list of frontmatter properties to display (optional)
  - Example: `properties: author, date, tags, status`
  - Supports nested objects in frontmatter

- **header**: The exact name of a header whose content you want to display (optional)
  - Example: `header: Summary`
  - The plugin will extract content below this header until the next header
  - Supports content inside code blocks

- **thumb**: Override thumbnail with a specific frontmatter property (optional)
  - Example: `thumb: coverUrl`
  - Supports both HTTP/HTTPS URLs and local file paths
  - Falls back to first image in content if property doesn't exist

### Examples

#### Simple Card with Just a Link

````markdown
```link-card
link: [[My Project]]
```
````

#### Card with Properties

````markdown
```link-card
link: [[Book Notes - Atomic Habits]]
properties: author, year, rating, genre
```
````

#### Card with Header Content

````markdown
```link-card
link: [[Meeting Notes 2024-01-08]]
properties: date, attendees
header: Action Items
```
````

#### Complete Example

````markdown
```link-card
link: [[Movie - Inception]]
properties: director, year, rating, genre
header: Plot Summary
thumb: coverUrl
```
````

This will create a card that displays:
- A thumbnail from the `coverUrl` property (or first image if not found)
- The note title
- Properties: director, year, rating, genre
- Content from under the "Plot Summary" header

#### Movie Database Example

````markdown
```link-card
link: [[Сорвать куш (2009)]]
properties: Название, Рейтинг, Год
header: Описание
thumb: coverUrl
```
````

## Settings

Access plugin settings via Settings → Link Card Preview:

- **Card Layout**: Choose between horizontal (thumbnail on left) or vertical (thumbnail on top)
- **Thumbnail Width**: Set the width of thumbnails in pixels (default: 200)
- **Thumbnail Height**: Set the height of thumbnails in pixels (default: 150)
- **Show Title**: Toggle whether to display the note title in the card

## How It Works

### Thumbnail Extraction

The plugin can extract thumbnails in multiple ways:

1. **From frontmatter property** (if `thumb` parameter is specified):
   - HTTP/HTTPS URLs are used directly
   - Local file paths are resolved within the vault
   - Handles nested objects in YAML frontmatter

2. **Auto-detection** (fallback or default):
   - Finds the first image in the linked note's content
   - Supports Wiki-style links: `![[image.png]]`
   - Supports Markdown-style links: `![alt text](image.png)`

The image is automatically resized according to your settings.

### Property Extraction

Properties are extracted from the frontmatter of the linked note. For example, if your note has:

```yaml
---
author: James Clear
year: 2018
rating: 5
genre: Self-Help
---
```

You can display these in your card by listing them in the `properties` parameter.

### Header Content Extraction

When you specify a header name, the plugin:
1. Finds the exact header match in the linked note
2. Extracts all content below that header (including content inside code blocks)
3. Stops when it encounters the next header of the same or higher level
4. Renders the content as markdown in the card

### Error Handling

The plugin displays user-friendly error cards when issues occur:
- **No link specified**: When the `link:` parameter is missing
- **File not found**: When the linked file doesn't exist in the vault
- **General errors**: Any unexpected issues during card rendering

Error cards maintain the same visual style as regular cards for consistency.

## Tips

1. **Consistent Properties**: Use consistent property names across your notes for better card displays
2. **Header Names**: Use exact header names (case-sensitive) in the `header` parameter
3. **Image Placement**: Place your main image early in the note for it to be used as the thumbnail
4. **Layout Choice**: Use horizontal layout for notes with landscape images, vertical for portrait images

## Troubleshooting

**Card shows "Error: File not found"**
- Make sure the link path is correct
- Check that the file exists in your vault

**Thumbnail not showing**
- Verify there's at least one image in the linked note
- Make sure the image file exists and is accessible

**Properties not displaying**
- Check that the property names match exactly (case-sensitive)
- Verify the properties exist in the frontmatter of the linked note

**Header content not showing**
- Ensure the header name matches exactly (including capitalization)
- Check that there's content below the header

## Styling

The plugin uses CSS variables from your theme for consistent styling. You can customize the appearance by adding CSS snippets to override the default styles:

- `.link-card`: Main card container
- `.link-card-thumbnail`: Thumbnail container
- `.link-card-content`: Content container
- `.link-card-title`: Title element
- `.link-card-properties`: Properties container
- `.link-card-text`: Text block from header

## Advanced Features

### Nested Frontmatter Properties

The plugin handles complex YAML structures in frontmatter. For example:

```yaml
---
Год:
  2009:
Рейтинг:
  "{ ratingKp }":
coverUrl:
  "https://example.com/image.jpg":
---
```

When you request these properties, the plugin extracts the first key as the value.

### Backlinks Support

Links created by the plugin are properly registered in Obsidian's metadata cache, ensuring:
- Backlinks appear in the target notes
- Links show in the graph view
- Hover previews work correctly

## Version History

### 1.0.0
- Initial release
- Basic link card functionality
- Property display with nested object support
- Thumbnail extraction from content or frontmatter properties
- Header content extraction (including code blocks)
- Configurable layouts
- User-friendly error handling
- Backlinks integration
