import { config, singleton, collection, fields } from '@keystatic/core';
import { cloudinaryField } from './src/components/admin/cloudinary-field';

export default config({
  // Use 'local' in development to avoid consuming GitHub API quota.
  // In production (Vercel), override to 'github' via env vars.
  storage: {
    kind: 'local',
  },

  singletons: {
    globalSettings: singleton({
      label: 'Global Settings (About Me & Contact)',
      path: 'src/content/global-settings/',
      format: { data: 'json' },
      schema: {
        // --- About Me section ---
        name: fields.text({
          label: 'Full Name',
          description: 'The artist full display name.',
          validation: { isRequired: true, length: { min: 2, max: 100 } },
        }),
        role: fields.text({
          label: 'Role / Tagline',
          description: 'Short professional tagline, e.g. "Motion Designer & Animator".',
          validation: { isRequired: true, length: { min: 2, max: 120 } },
        }),
        bio: fields.text({
          label: 'About Me (Biography)',
          multiline: true,
          description: 'Short biography shown on the homepage and contact section.',
          validation: { isRequired: true, length: { min: 10, max: 2000 } },
        }),

        // --- Contact Info section ---
        email: fields.text({
          label: 'Contact Email',
          description: 'Public contact email address.',
          validation: { isRequired: true, length: { min: 5, max: 255 } },
        }),
        linkedinUrl: fields.url({
          label: 'LinkedIn URL',
          description: 'Full LinkedIn profile URL (optional).',
        }),
        instagramUrl: fields.url({
          label: 'Instagram URL',
          description: 'Full Instagram profile URL (optional).',
        }),
        vimeoUrl: fields.url({
          label: 'Vimeo URL',
          description: 'Full Vimeo profile URL (optional).',
        }),
      },
    }),
  },

  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'title',
      path: 'src/content/projects/*',
      format: { data: 'json' },
      schema: {
        // --- Core fields ---
        title: fields.slug({
          name: {
            label: 'Project Title',
            description: 'The project name. Used as the URL slug.',
            validation: { isRequired: true, length: { min: 2, max: 120 } },
          },
        }),
        description: fields.text({
          label: 'Short Description',
          multiline: true,
          description: 'Brief description shown in the portfolio grid.',
          validation: { isRequired: true, length: { min: 10, max: 500 } },
        }),
        client: fields.text({
          label: 'Client Name',
          description: 'Name of the client or brand this project was made for (optional).',
        }),
        year: fields.integer({
          label: 'Year',
          description: 'Year the project was completed.',
        }),

        // --- Primary media (framerate.tv) ---
        // ARCHITECTURE: Store only the framerate.tv video ID (not full URL).
        // The component assembles: https://app.framerate.tv/videos/{framerateId}
        framerateId: fields.text({
          label: 'framerate.tv Video ID',
          description:
            'The unique video identifier from framerate.tv (e.g. "abc123"). Do NOT paste the full URL.',
          validation: { length: { min: 1, max: 200 } },
        }),

        // --- Static thumbnail (WebP/JPG/PNG) ---
        // STORY 1.4: Uses the CloudinaryUploadField for direct browser-to-Cloudinary upload.
        // OPTIONAL: If not set, the frontend renders a default fallback image.
        // ARCHITECTURE: Stores only Cloudinary public_id — never a full URL.
        thumbnailId: cloudinaryField({
          label: 'Project Thumbnail',
          description:
            'Upload the static thumbnail image (JPG, WebP or PNG, max 15MB). ' +
            'If not set, a default placeholder will be shown on the site.',
          folder: 'portfolio/thumbnails',
          formats: ['jpg', 'jpeg', 'png', 'webp'],
          maxFileSize: 15 * 1024 * 1024, // 15MB
          required: false, // Optional — frontend has a fallback
        }),

        // --- Hover / gallery GIF array ---
        // STORY 1.4: Each GIF uses CloudinaryUploadField for direct upload.
        // ARCHITECTURE: Array of Cloudinary public_ids — never full URLs.
        // Max file size: 15MB enforced by the Cloudinary Upload Widget.
        gifIds: fields.array(
          cloudinaryField({
            label: 'GIF',
            description: 'Upload an animated GIF (max 15MB). Use framerate.tv for larger videos.',
            folder: 'portfolio/gifs',
            formats: ['gif'],
            maxFileSize: 15 * 1024 * 1024, // 15MB
            required: true,
          }),
          {
            label: 'Hover GIFs',
            description:
              'Add animated GIFs that play on hover in the portfolio grid. ' +
              'Each GIF is uploaded directly to Cloudinary (max 15MB each).',
            itemLabel: (props) => {
              // @ts-expect-error – custom field value access
              const val = props.fields.value as string | null;
              return val ? `GIF: ${val}` : 'New GIF (not yet uploaded)';
            },
          },
        ),

        // --- Optional long description / intro text ---
        intro: fields.text({
          label: 'Long Description / Intro (optional)',
          multiline: true,
          description: 'Extended description shown on the project detail page.',
          validation: { length: { max: 3000 } },
        }),

        // --- Display order ---
        order: fields.integer({
          label: 'Display Order',
          description: 'Lower numbers appear first in the grid.',
          defaultValue: 100,
        }),
      },
    }),
  },
});
