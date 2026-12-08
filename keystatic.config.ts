import { config, singleton, collection, fields } from "@keystatic/core";
import { cloudinaryField } from "./src/components/admin/cloudinary-field";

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
    navigation: ["globalSettings", "projects"],
  },

  singletons: {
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
          description: "Brief description shown in the portfolio grid.",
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

        // --- Primary media (framerate.tv) ---
        // ARCHITECTURE: Store only the framerate.tv video ID (not full URL).
        // The component assembles: https://app.framerate.tv/videos/{framerateId}
        framerateId: fields.text({
          label: "framerate.tv Video ID",
          description:
            'The unique video identifier from framerate.tv (e.g. "abc123"). Do NOT paste the full URL.',
          validation: { length: { min: 1, max: 200 } },
        }),

        // --- Secondary media (framerate.tv) ---
        // OPTIONAL: Same architecture as framerateId. Render on the detail page
        // mixed among media gallery images and GIFs.
        secondaryFramerateId: fields.text({
          label: "Secondary framerate.tv Video ID (optional)",
          description:
            "An optional second framerate.tv video. Enter only the video ID, not the full URL.",
          validation: { length: { max: 200 } },
        }),

        // --- Static thumbnail (WebP/JPG/PNG) ---
        // STORY 1.4: Uses the CloudinaryUploadField for direct browser-to-Cloudinary upload.
        // OPTIONAL: If not set, the frontend renders a default fallback image.
        // ARCHITECTURE: Stores only Cloudinary public_id — never a full URL.
        thumbnailId: cloudinaryField({
          label: "Project Thumbnail",
          description:
            "Upload the static thumbnail image (JPG, WebP or PNG, max 15MB). " +
            "If not set, a default placeholder will be shown on the site.",
          folder: "portfolio/thumbnails",
          formats: ["jpg", "jpeg", "png", "webp"],
          maxFileSize: 15 * 1024 * 1024, // 15MB
          required: false, // Optional — frontend has a fallback
        }),

        // --- Hover GIF (single GIF that plays on grid hover) ---
        // Shown in the portfolio grid when the visitor hovers over this project.
        // ARCHITECTURE: Stores only Cloudinary public_id — never a full URL.
        hoverGifId: cloudinaryField({
          label: "Hover GIF",
          description:
            "Upload the animated GIF that plays when a visitor hovers over this project in the grid (max 15MB). " +
            "Keep it short and punchy — it is the first impression.",
          folder: "portfolio/hover",
          formats: ["gif"],
          maxFileSize: 15 * 1024 * 1024, // 15MB
          required: false,
        }),

        // --- Mixed media gallery (images + GIFs, freely orderable) ---
        // The editor can mix static images and animated GIFs in any order.
        // ARCHITECTURE: Each item stores only the Cloudinary public_id — never full URLs.
        mediaItems: fields.array(
          fields.object({
            type: fields.select({
              label: "Media Type",
              description: "Choose the type of media you are uploading.",
              options: [
                { label: "Static Image (JPG / PNG / WebP)", value: "image" },
                { label: "Animated GIF", value: "gif" },
              ],
              defaultValue: "image",
            }),
            publicId: cloudinaryField({
              label: "Upload file",
              description: "Upload directly to Cloudinary (max 15MB).",
              folder: "portfolio/gallery",
              formats: ["jpg", "jpeg", "png", "webp", "gif"],
              maxFileSize: 15 * 1024 * 1024, // 15MB
              required: true,
            }),
          }),
          {
            label: "Media Gallery",
            description:
              "Add images (JPG/PNG/WebP) and animated GIFs. " +
              "Drag the items to reorder — this order is used on the detail page and for hover previews.",
            itemLabel: (props) => {
              const type = props.fields.type.value as string;
              const id = props.fields.publicId.value as string | null;
              const typeLabel = type === "gif" ? "GIF" : "Image";
              return id
                ? `${typeLabel}: ${id.split("/").pop()}`
                : `New ${typeLabel} (not uploaded yet)`;
            },
          },
        ),

        // --- Optional intro (left) and long description (right) ---
        lead: fields.text({
          label: "Intro (optional)",
          multiline: true,
          description:
            "Short highlighted text shown on the left, next to the long description, on the project detail page.",
          validation: { length: { max: 500 } },
        }),
        intro: fields.text({
          label: "Long Description (optional)",
          multiline: true,
          description: "Extended description shown on the right of the project detail page.",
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
