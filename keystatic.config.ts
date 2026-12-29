import { config, singleton, collection, fields } from "@keystatic/core";
import { cloudinaryField, cloudinaryMediaField } from "./src/components/admin/cloudinary-field";
import { cloudinaryGalleryField } from "./src/components/admin/cloudinary-gallery-field";

export default config({
  storage: import.meta.env.DEV
    ? { kind: "local" }
    : {
        kind: "github",
        // Keystatic has no user allowlist: anyone with write access to this
        // repo who authorizes the GitHub App can edit. See docs/client-access-setup.md.
        repo: import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO || "Markuson/ivo_corr",
        ...(import.meta.env.PUBLIC_KEYSTATIC_ENTRY_BRANCH
          ? { entryBranch: import.meta.env.PUBLIC_KEYSTATIC_ENTRY_BRANCH }
          : {}),
      },

  // Only the content the client edits; Keystatic has no option to hide the
  // dashboard's branch section (see docs/client-access-setup.md).
  ui: {
    navigation: ["home", "globalSettings", "projects"],
  },

  singletons: {
    home: singleton({
      label: "Home",
      path: "src/content/home/",
      format: { data: "json" },
      schema: {
        // ARCHITECTURE: Store only the framerate.tv video ID (not full URL).
        framerateId: fields.text({
          label: "Home Video (framerate.tv Video ID)",
          description:
            'The video shown at the top of the homepage. It is independent from the projects. Enter only the video ID (e.g. "abc123"), not the full URL.',
          validation: { length: { min: 1, max: 200 } },
        }),
      },
    }),
    globalSettings: singleton({
      label: "Global Settings (About Me & Contact)",
      path: "src/content/global-settings/",
      format: { data: "json" },
      schema: {
        // --- About Me section ---
        name: fields.text({
          label: "Full Name",
          description: "The artist full display name.",
          validation: { isRequired: true, length: { min: 2, max: 100 } },
        }),
        headline: fields.text({
          label: "Homepage Headline",
          description:
            "The main headline shown on the homepage. Use line breaks for multi-line text.",
          validation: { isRequired: true, length: { min: 10, max: 500 } },
          multiline: true,
        }),
        infoModalHeadline: fields.text({
          label: "Info Headline",
          description: "The headline shown in the info modal.",
          validation: { isRequired: true, length: { min: 10, max: 500 } },
        }),
        bio: fields.text({
          label: "Info Biography",
          multiline: true,
          description:
            "Short biography shown on the contact section. Use line breaks for multi-line text.",
          validation: { isRequired: true, length: { min: 10, max: 2000 } },
        }),

        areasOfWork: fields.array(
          fields.text({
            label: "Area of Work",
            validation: { length: { min: 1, max: 100 } },
          }),
          {
            label: "Areas of Work",
            description: "List of areas of expertise shown in the info modal.",
            itemLabel: (props) => props.value || "New area",
          },
        ),
        selectedClients: fields.array(
          fields.text({
            label: "Selected Client",
            validation: { length: { min: 1, max: 100 } },
          }),
          {
            label: "Selected Clients",
            description: "List of selected clients shown in the info modal.",
            itemLabel: (props) => props.value || "New client",
          },
        ),

        // --- Contact Info section ---
        email: fields.text({
          label: "Contact Email",
          description: "Public contact email address.",
          validation: { isRequired: true, length: { min: 5, max: 255 } },
        }),
        linkedinUrl: fields.url({
          label: "LinkedIn URL",
          description: "Full LinkedIn profile URL (optional).",
        }),
        instagramUrl: fields.url({
          label: "Instagram URL",
          description: "Full Instagram profile URL (optional).",
        }),
        behanceUrl: fields.url({
          label: "Behance URL",
          description: "Full Behance profile URL (optional).",
        }),
      },
    }),
  },

  collections: {
    projects: collection({
      label: "Projects",
      slugField: "title",
      path: "src/content/projects/*",
      format: { data: "json" },
      schema: {
        // --- Core fields ---
        title: fields.slug({
          name: {
            label: "Project Title",
            description: "The project name. Used as the URL slug.",
            validation: { isRequired: true, length: { min: 2, max: 120 } },
          },
        }),
        description: fields.text({
          label: "Short Description",
          multiline: true,
          description: "Brief description shown next to the title on the project detail page. Use **bold** and _italic_.",
          validation: { isRequired: true, length: { min: 10, max: 500 } },
        }),
        client: fields.text({
          label: "Client Name",
          description:
            "Name of the client or brand this project was made for (optional).",
        }),
        year: fields.text({
          label: "Year",
          description:
            "Year the project was completed (e.g. 2025). Leave empty to hide it on the project page.",
          validation: {
            length: { max: 4 },
            pattern: {
              regex: /^(?:[0-9]{4})?$/,
              message: "Must be a 4-digit year (e.g. 2025) or left empty.",
            },
          },
        }),

        // --- Main asset (framerate.tv video, or Cloudinary image/GIF) ---
        // ARCHITECTURE: Store only the framerate.tv video ID or the Cloudinary
        // public_id — never a full URL.
        mainAsset: fields.conditional(
          fields.select({
            label: "Main Asset",
            description: "What is shown at the top of the project page.",
            options: [
              { label: "Video", value: "video" },
              { label: "Image / GIF", value: "image" },
            ],
            defaultValue: "video",
          }),
          {
            video: fields.text({
              label: "framerate.tv Video ID",
              description:
                'The unique video identifier from framerate.tv (e.g. "abc123"). Do NOT paste the full URL.',
              validation: { length: { min: 1, max: 200 } },
            }),
            image: cloudinaryMediaField({
              label: "Main Image / GIF",
              description:
                "Upload an image (JPG, PNG or WebP) or an animated GIF (max 15MB). It is shown full width, uncropped. " +
                "A GIF also plays when a visitor hovers over this project in the grid; an image has no hover preview.",
              folder: "portfolio/main",
              required: true,
            }),
          },
        ),

        // --- Secondary media (framerate.tv) ---
        // OPTIONAL: Video ID only, like the main video. Rendered on the detail page
        // between Gallery 1 and the intro text.
        secondaryFramerateId: fields.text({
          label: "Secondary framerate.tv Video ID (optional)",
          description:
            "An optional second framerate.tv video. Enter only the video ID, not the full URL.",
          validation: { length: { max: 200 } },
        }),

        // --- Static thumbnail (WebP/JPG/PNG) ---
        // STORY 1.4: Uses the CloudinaryUploadField for direct browser-to-Cloudinary upload.
        // OPTIONAL: If not set, the grid uses the main image/GIF, or a placeholder.
        // ARCHITECTURE: Stores only Cloudinary public_id — never a full URL.
        thumbnailId: cloudinaryField({
          label: "Project Thumbnail",
          description:
            "Upload the static thumbnail image (JPG, WebP or PNG, max 15MB). " +
            "If not set, the main image or GIF is used; projects with a video show a placeholder.",
          folder: "portfolio/thumbnails",
          formats: ["jpg", "jpeg", "png", "webp"],
          maxFileSize: 15 * 1024 * 1024, // 15MB
          required: false, // Optional — frontend has a fallback
        }),

        // --- Hover GIF (single GIF that plays on grid hover) ---
        // Shown in the portfolio grid when the visitor hovers over this project.
        // Ignored when the main asset is an image (no preview) or a GIF (plays itself).
        // ARCHITECTURE: Stores only Cloudinary public_id — never a full URL.
        hoverGifId: cloudinaryField({
          label: "Hover GIF",
          description:
            "Upload the animated GIF that plays when a visitor hovers over this project in the grid (max 15MB). " +
            "Keep it short and punchy — it is the first impression. " +
            "Only used when the main asset is a video.",
          folder: "portfolio/hover",
          formats: ["gif"],
          maxFileSize: 15 * 1024 * 1024, // 15MB
          required: false,
        }),

        // --- Media galleries (images + GIFs, freely orderable) ---
        // Two independent blocks on the detail page; the client decides how many
        // items go in each. Edited as a thumbnail grid (custom field).
        // ARCHITECTURE: Each item stores only the Cloudinary public_id — never full URLs.
        galleryTop: cloudinaryGalleryField({
          label: "Gallery 1 (after the title, before the secondary video)",
          description:
            "Images (JPG/PNG/WebP) and animated GIFs shown after the title and description. " +
            "Upload several at once, then drag the thumbnails or use the buttons to reorder.",
          folder: "portfolio/gallery",
        }),
        galleryBottom: cloudinaryGalleryField({
          label: "Gallery 2 (after the intro text)",
          description:
            "Images (JPG/PNG/WebP) and animated GIFs shown after the intro and long description. " +
            "Upload several at once, then drag the thumbnails or use the buttons to reorder.",
          folder: "portfolio/gallery",
        }),

        // --- Optional intro (left) and long description (right) ---
        lead: fields.text({
          label: "Intro (optional)",
          multiline: true,
          description:
            "Short highlighted text shown on the left, next to the long description, on the project detail page. Use **bold** and _italic_.",
          validation: { length: { max: 500 } },
        }),
        intro: fields.text({
          label: "Long Description (optional)",
          multiline: true,
          description:
            "Extended description shown on the right of the project detail page. Use **bold** and _italic_.",
          validation: { length: { max: 3000 } },
        }),

        // --- Display order ---
        order: fields.integer({
          label: "Display Order",
          description: "Lower numbers appear first in the grid.",
          defaultValue: 100,
        }),
      },
    }),
  },
});
