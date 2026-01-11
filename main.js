const { Plugin, PluginSettingTab, Setting, MarkdownRenderer } = require('obsidian');

const DEFAULT_SETTINGS = {
	layout: 'horizontal', // 'horizontal' or 'vertical'
	thumbnailWidth: 200,
	thumbnailHeight: 150,
	showTitle: true
};

class LinkCardPreviewPlugin extends Plugin {
	async onload() {
		await this.loadSettings();

		// Register markdown code block processor
		this.registerMarkdownCodeBlockProcessor('link-card', async (source, el, ctx) => {
			await this.processLinkCard(source, el, ctx);
		});

		// Add settings tab
		this.addSettingTab(new LinkCardPreviewSettingTab(this.app, this));
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	async processLinkCard(source, el, ctx) {
		try {
			// Parse the code block content
			const config = this.parseConfig(source);

			if (!config.link) {
				this.renderErrorCard(el, 'No link specified', 'Please add a "link:" parameter to your link-card block');
				return;
			}

			// Get the linked file
			const file = this.app.metadataCache.getFirstLinkpathDest(config.link, ctx.sourcePath);

			if (!file) {
				this.renderErrorCard(el, 'File not found', `Could not find file "${config.link}"`);
				return;
			}

			// Read file content and metadata
			const content = await this.app.vault.read(file);
			const metadata = this.app.metadataCache.getFileCache(file);

			// Extract card data
			const cardData = {
				title: file.basename,
				link: config.link,
				properties: this.extractProperties(metadata, config.properties),
				thumbnail: await this.extractThumbnail(content, file, metadata, config.thumb),
				textBlock: this.extractTextBlock(content, config.header)
			};

			// Render the card
			this.renderCard(el, cardData, ctx);
		} catch (error) {
			this.renderErrorCard(el, 'Error rendering card', error.message || String(error));
		}
	}

	parseConfig(source) {
		const config = {
			link: null,
			properties: [],
			header: null,
			thumb: null
		};

		const lines = source.trim().split('\n');

		for (const line of lines) {
			const trimmedLine = line.trim();

			// Parse link
			if (trimmedLine.startsWith('link:')) {
				let link = trimmedLine.substring(5).trim();
				// Remove [[ ]] brackets if present
				link = link.replace(/^\[\[/, '').replace(/\]\]$/, '');
				config.link = link;
			}
			// Parse properties
			else if (trimmedLine.startsWith('properties:')) {
				const propsStr = trimmedLine.substring(11).trim();
				config.properties = propsStr.split(',').map(p => p.trim()).filter(p => p);
			}
			// Parse header
			else if (trimmedLine.startsWith('header:')) {
				config.header = trimmedLine.substring(7).trim();
			}
			// Parse thumb
			else if (trimmedLine.startsWith('thumb:')) {
				config.thumb = trimmedLine.substring(6).trim();
			}
		}

		return config;
	}

	extractProperties(metadata, requestedProps) {
		if (!metadata || !metadata.frontmatter) {
			return [];
		}

		const properties = [];
		const frontmatter = metadata.frontmatter;

		for (const prop of requestedProps) {
			if (frontmatter.hasOwnProperty(prop)) {
				let value = frontmatter[prop];

				// Format arrays
				if (Array.isArray(value)) {
					value = value.join(', ');
				}
				// Handle nested objects - extract first key
				else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
					const keys = Object.keys(value);
					if (keys.length > 0) {
						// Use the first key as the value (common in YAML nested structures)
						value = keys[0].replace(/[:"]/g, '').trim();
					} else {
						value = '';
					}
				}

				properties.push({
					name: prop,
					value: String(value)
				});
			}
		}

		return properties;
	}

	async extractThumbnail(content, file, metadata, thumbProperty) {
		// First, try to get thumbnail from property if specified
		if (thumbProperty && metadata && metadata.frontmatter) {
			const thumbValue = metadata.frontmatter[thumbProperty];

			if (thumbValue) {
				let url = thumbValue;

				// Handle nested objects - extract first key
				if (typeof url === 'object' && url !== null && !Array.isArray(url)) {
					const keys = Object.keys(url);
					if (keys.length > 0) {
						url = keys[0].replace(/[:"]/g, '').trim();
					}
				}

				// If it's a URL (starts with http:// or https://), use it directly
				if (typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'))) {
					return url;
				}

				// Otherwise, try to resolve it as a local file path
				if (typeof url === 'string' && url.trim()) {
					const imageFile = this.app.metadataCache.getFirstLinkpathDest(url, file.path);
					if (imageFile) {
						return this.app.vault.getResourcePath(imageFile);
					}
				}
			}
		}

		// Fallback: Find first image in content
		const imageRegex = /!\[\[([^\]]+)\]\]|!\[([^\]]*)\]\(([^\)]+)\)/;
		const match = content.match(imageRegex);

		if (!match) {
			return null;
		}

		let imagePath;

		// Wiki-style image: ![[image.png]]
		if (match[1]) {
			imagePath = match[1];
		}
		// Markdown-style image: ![](image.png)
		else if (match[3]) {
			imagePath = match[3];
		}

		if (!imagePath) {
			return null;
		}

		// Resolve image path
		const imageFile = this.app.metadataCache.getFirstLinkpathDest(imagePath, file.path);

		if (!imageFile) {
			return null;
		}

		// Get resource path for the image
		const resourcePath = this.app.vault.getResourcePath(imageFile);

		return resourcePath;
	}

	extractTextBlock(content, headerName) {
		if (!headerName) {
			return null;
		}

		// Remove frontmatter
		const contentWithoutFrontmatter = content.replace(/^---\n[\s\S]*?\n---\n/, '');

		const lines = contentWithoutFrontmatter.split('\n');
		let inTargetSection = false;
		let inCodeBlock = false;
		let textBlock = [];

		for (let i = 0; i < lines.length; i++) {
			const line = lines[i];

			// Check for code block delimiters
			if (line.trim().startsWith('```')) {
				if (inTargetSection) {
					inCodeBlock = !inCodeBlock;
					continue; // Skip the ``` line itself
				}
			}

			// Check if this is a heading
			const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);

			if (headingMatch && !inCodeBlock) {
				const headingText = headingMatch[2].trim();

				// If we found our target header
				if (headingText === headerName) {
					inTargetSection = true;
					continue;
				}
				// If we're in target section and hit another header of same or higher level, stop
				else if (inTargetSection) {
					break;
				}
			}
			// If we're in the target section, collect lines (including code block content)
			else if (inTargetSection && line.trim()) {
				textBlock.push(line);
			}
		}

		return textBlock.length > 0 ? textBlock.join('\n').trim() : null;
	}

	renderErrorCard(el, errorTitle, errorMessage) {
		// Create card container with error styling
		const card = el.createEl('div', {
			cls: 'link-card link-card-error-container'
		});

		// Add error icon and title
		const errorHeader = card.createEl('div', { cls: 'link-card-error-header' });
		errorHeader.createEl('span', {
			text: '⚠️ ',
			cls: 'link-card-error-icon'
		});
		errorHeader.createEl('span', {
			text: errorTitle,
			cls: 'link-card-error-title'
		});

		// Add error message
		card.createEl('div', {
			text: errorMessage,
			cls: 'link-card-error-message'
		});
	}

	renderCard(el, cardData, ctx) {
		const layout = this.settings.layout;

		// Create card container
		const card = el.createEl('div', {
			cls: `link-card link-card-${layout}`
		});

		// Add thumbnail if available
		if (cardData.thumbnail) {
			const thumbnailContainer = card.createEl('div', { cls: 'link-card-thumbnail' });
			thumbnailContainer.createEl('img', {
				attr: {
					src: cardData.thumbnail,
					alt: cardData.title
				}
			});
		}

		// Create content container
		const contentContainer = card.createEl('div', { cls: 'link-card-content' });

		// Add title
		if (this.settings.showTitle) {
			const titleEl = contentContainer.createEl('div', { cls: 'link-card-title' });
			// Use MarkdownRenderer to render the link so Obsidian tracks backlinks
			// Pass ctx.sourcePath so the link is registered from the correct source file
			const linkMarkdown = `[[${cardData.link}|${cardData.title}]]`;
			MarkdownRenderer.renderMarkdown(linkMarkdown, titleEl, ctx.sourcePath, this);
		}

		// Add properties
		if (cardData.properties.length > 0) {
			const propsContainer = contentContainer.createEl('div', { cls: 'link-card-properties' });

			for (const prop of cardData.properties) {
				const propEl = propsContainer.createEl('div', { cls: 'link-card-property' });
				propEl.createEl('span', {
					text: `${prop.name}: `,
					cls: 'link-card-property-name'
				});
				propEl.createEl('span', {
					text: prop.value,
					cls: 'link-card-property-value'
				});
			}
		}

		// Add text block
		if (cardData.textBlock) {
			const textContainer = contentContainer.createEl('div', { cls: 'link-card-text' });
			// Use MarkdownRenderer to properly render markdown content
			MarkdownRenderer.renderMarkdown(cardData.textBlock, textContainer, ctx.sourcePath, this);
		}
	}
}

class LinkCardPreviewSettingTab extends PluginSettingTab {
	constructor(app, plugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display() {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'Link Card Preview Settings' });

		new Setting(containerEl)
			.setName('Card Layout')
			.setDesc('Choose the layout for link cards')
			.addDropdown(dropdown => dropdown
				.addOption('horizontal', 'Horizontal (thumbnail left)')
				.addOption('vertical', 'Vertical (thumbnail top)')
				.setValue(this.plugin.settings.layout)
				.onChange(async (value) => {
					this.plugin.settings.layout = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Thumbnail Width')
			.setDesc('Width of the thumbnail in pixels')
			.addText(text => text
				.setPlaceholder('200')
				.setValue(String(this.plugin.settings.thumbnailWidth))
				.onChange(async (value) => {
					const width = parseInt(value);
					if (!isNaN(width) && width > 0) {
						this.plugin.settings.thumbnailWidth = width;
						await this.plugin.saveSettings();
					}
				}));

		new Setting(containerEl)
			.setName('Thumbnail Height')
			.setDesc('Height of the thumbnail in pixels')
			.addText(text => text
				.setPlaceholder('150')
				.setValue(String(this.plugin.settings.thumbnailHeight))
				.onChange(async (value) => {
					const height = parseInt(value);
					if (!isNaN(height) && height > 0) {
						this.plugin.settings.thumbnailHeight = height;
						await this.plugin.saveSettings();
					}
				}));

		new Setting(containerEl)
			.setName('Show Title')
			.setDesc('Display the note title in the card')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.showTitle)
				.onChange(async (value) => {
					this.plugin.settings.showTitle = value;
					await this.plugin.saveSettings();
				}));
	}
}

module.exports = LinkCardPreviewPlugin;
